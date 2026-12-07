const express = require("express");
const rateLimit = require("express-rate-limit");
const db = require("../db");
const { requireLogin } = require("../auth");
const { baseUrl } = require("../baseUrl");
const { lookup } = require("../dnsLookup");
const { solutionsOpen } = require("../settings");

const router = express.Router();
router.use(requireLogin);
// Groups must write their member names first.
router.use((req, res, next) => {
  if (req.session.user.needs_members) {
    return res.status(403).json({
      needs_members: true,
      error: { en: "Write your group members' names first.", bn: "আগে তোমাদের গ্রুপের সদস্যদের নাম লেখো।" },
    });
  }
  next();
});

// Answers are compared without caring about upper/lower case or extra spaces.
const normalize = (s) => String(s || "").trim().replace(/\s+/g, "").toUpperCase();

// The saved flag is always correct. If the challenge names a website (dns_flag),
// HEAT{<its live IP address>} is correct too, so a changed IP never breaks the challenge.
async function isCorrect(challenge, answer) {
  const given = normalize(answer);
  if (given === normalize(challenge.flag)) return true;
  if (!challenge.dns_flag) return false;
  try {
    const { ips } = await lookup(challenge.dns_flag);
    return ips.some((ip) => given === normalize(`HEAT{${ip}}`));
  } catch {
    return false;
  }
}

// {{BASE_URL}} in a description becomes the server's address (PUBLIC_URL in .env), e.g. http://192.168.11.2
const withBaseUrl = (text, req) => (text || "").replaceAll("{{BASE_URL}}", baseUrl(req));

router.get("/", async (req, res, next) => {
  try {
    const open = await solutionsOpen();
    const { rows } = await db.query(
      `SELECT c.id, c.sort_order, c.points, c.max_attempts,
              c.title_en, c.title_bn, c.description_en, c.description_bn,
              c.flag, c.solution_en, c.solution_bn,
              COALESCE(BOOL_OR(s.correct), FALSE) AS solved,
              COUNT(s.id) FILTER (WHERE NOT s.correct)::int AS wrong_attempts,
              (SELECT COUNT(DISTINCT s2.user_id)::int FROM submissions s2
                 JOIN users u2 ON u2.id = s2.user_id
                WHERE s2.challenge_id = c.id AND s2.correct AND NOT u2.is_admin) AS solves
         FROM challenges c
         LEFT JOIN submissions s ON s.challenge_id = c.id AND s.user_id = $1
        WHERE c.visible
        GROUP BY c.id
        ORDER BY c.sort_order, c.id`,
      [req.session.user.id]
    );
    res.json({
      solutions_open: open,
      challenges: rows.map((c) => ({
        id: c.id,
        number: c.sort_order,
        points: c.points,
        title: { en: c.title_en, bn: c.title_bn },
        description: { en: withBaseUrl(c.description_en, req), bn: withBaseUrl(c.description_bn, req) },
        solved: c.solved,
        solves: c.solves,
        max_attempts: c.max_attempts,
        attempts_left: c.max_attempts == null ? null : Math.max(0, c.max_attempts - c.wrong_attempts),
        // Flags and solutions leave the server only after the admin opens the solutions.
        ...(open && {
          solution: {
            en: c.solution_en ? withBaseUrl(c.solution_en, req) : null,
            bn: c.solution_bn ? withBaseUrl(c.solution_bn, req) : null,
            flag: c.flag,
          },
        }),
      })),
    });
  } catch (err) {
    next(err);
  }
});

const submitLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => String(req.session.user?.id || req.ip),
  message: { error: { en: "Slow down! Wait a minute and try again.", bn: "একটু ধীরে! এক মিনিট পরে আবার চেষ্টা করো।" } },
});

router.post("/:id/submit", submitLimiter, async (req, res, next) => {
  try {
    const userId = req.session.user.id;
    const challengeId = Number(req.params.id);
    const answer = String(req.body?.answer || "").slice(0, 200);
    if (!answer.trim()) {
      return res.status(400).json({ error: { en: "Type an answer first.", bn: "আগে একটি উত্তর লেখো।" } });
    }

    const { rows } = await db.query("SELECT id, flag, max_attempts, dns_flag FROM challenges WHERE id = $1 AND visible", [challengeId]);
    const challenge = rows[0];
    if (!challenge) return res.status(404).json({ error: { en: "Challenge not found.", bn: "চ্যালেঞ্জটি পাওয়া যায়নি।" } });

    const prev = await db.query(
      `SELECT COALESCE(BOOL_OR(correct), FALSE) AS solved,
              COUNT(*) FILTER (WHERE NOT correct)::int AS wrong
         FROM submissions WHERE user_id = $1 AND challenge_id = $2`,
      [userId, challengeId]
    );
    const { solved, wrong } = prev.rows[0];
    // Practice try: the challenge is already solved, or the solutions are open (the contest is over).
    // The answer is checked, but nothing is saved, no points are given and attempts are not counted.
    const open = solved ? false : await solutionsOpen();
    if (solved || open) {
      const practiceCorrect = await isCorrect(challenge, answer);
      const message = open
        ? practiceCorrect
          ? { en: "Correct! (Solutions are open: practice only, no points.)", bn: "সঠিক! (সমাধান খোলা: শুধু অনুশীলন, পয়েন্ট নেই।)" }
          : { en: "Not correct. Try again! (Practice)", bn: "সঠিক হয়নি। আবার চেষ্টা করো! (অনুশীলন)" }
        : practiceCorrect
          ? { en: "Correct! (Practice: no new points.)", bn: "সঠিক! (অনুশীলন: নতুন পয়েন্ট নেই।)" }
          : { en: "Not correct. Try again! (Practice)", bn: "সঠিক হয়নি। আবার চেষ্টা করো! (অনুশীলন)" };
      return res.json({ correct: practiceCorrect, practice: true, message });
    }
    if (challenge.max_attempts != null && wrong >= challenge.max_attempts) {
      return res.status(403).json({ error: { en: "No attempts left for this challenge.", bn: "এই চ্যালেঞ্জে আর কোনো চেষ্টা বাকি নেই।" } });
    }

    const correct = await isCorrect(challenge, answer);
    await db.query(
      "INSERT INTO submissions (user_id, challenge_id, answer, correct) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING",
      [userId, challengeId, answer, correct]
    );

    const attemptsLeft = challenge.max_attempts == null ? null : Math.max(0, challenge.max_attempts - wrong - (correct ? 0 : 1));
    if (correct) {
      return res.json({ correct: true, message: { en: "Correct! Well done.", bn: "সঠিক! খুব ভালো।" } });
    }
    res.json({
      correct: false,
      attempts_left: attemptsLeft,
      message:
        attemptsLeft === 0
          ? { en: "Not correct, and no attempts are left for this challenge.", bn: "সঠিক হয়নি, আর এই চ্যালেঞ্জে কোনো চেষ্টা বাকি নেই।" }
          : { en: "Not correct. Try again!", bn: "সঠিক হয়নি। আবার চেষ্টা করো!" },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
