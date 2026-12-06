// APIs behind the web pages: the DNS phonebook (challenge 3), Spot the Scam (Session 3)
// and the fake TakaPay prize page (challenge 8). Their answers live in
// data/challenges.json under "pages", never in the public code.
const express = require("express");
const rateLimit = require("express-rate-limit");
const { getPages } = require("../setup");
const { lookup, cleanName } = require("../dnsLookup");

const router = express.Router();
router.use(
  rateLimit({
    windowMs: 60 * 1000,
    limit: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: { en: "Slow down! Wait a minute.", bn: "একটু ধীরে! এক মিনিট অপেক্ষা করো।" } },
  })
);

// DNS phonebook: a real DNS lookup, like the nslookup command
router.get("/dns", async (req, res, next) => {
  try {
    if (!cleanName(req.query.name)) {
      return res.status(400).json({ error: { en: "Type a website name.", bn: "একটি ওয়েবসাইটের নাম লেখো।" } });
    }
    const r = await lookup(req.query.name);
    if (r.invalid) {
      return res.json({ found: false, invalid: true, name: r.name });
    }
    res.json({ found: r.ips.length > 0, name: r.name, ips: r.ips, ip: r.ips[0] || null, server: r.server, offline: !!r.offline });
  } catch (err) {
    next(err);
  }
});

// Spot the Scam (no login, no points): rounds ("sets") of SMS messages or web links.
// Items are sent WITHOUT their answers; each one is checked on its own.
// Older data files have one plain list, pages.scam.messages: it becomes a single round.
function scamSets() {
  const scam = getPages().scam || {};
  if (Array.isArray(scam.sets)) return scam.sets;
  return Array.isArray(scam.messages) ? [{ id: "messages", kind: "messages", items: scam.messages }] : [];
}

const publicItem = (kind, it) =>
  kind === "links"
    ? { id: it.id, url: it.url }
    : { id: it.id, from: it.from, time: it.time, text: it.text, note: it.note };

router.get("/scam", (req, res) => {
  const sets = scamSets().map((s) => {
    const kind = s.kind === "links" ? "links" : "messages";
    return { id: s.id, kind, title: s.title, subtitle: s.subtitle, items: (s.items || []).map((it) => publicItem(kind, it)) };
  });
  res.json({ sets });
});

router.post("/scam/check", (req, res) => {
  const item = scamSets()
    .flatMap((s) => s.items || [])
    .find((x) => x.id === req.body?.id);
  if (!item) return res.status(404).json({ error: { en: "Problem not found.", bn: "সমস্যাটি পাওয়া যায়নি।" } });
  const choice = req.body?.answer;
  if (choice !== "real" && choice !== "fake") {
    return res.status(400).json({ error: { en: "Choose Real or Fake.", bn: "আসল বা ভুয়া বেছে নাও।" } });
  }
  // Practice: always show the right answer and why, so students learn from every problem.
  res.json({ correct: choice === item.answer, answer: item.answer, clue: item.clue, owner: item.owner ?? null });
});

// TakaPay "Report this page": the student must say which address is really in the address bar.
router.post("/takapay/report", (req, res) => {
  const answer = cleanName(req.body?.answer);
  const flag = getPages().takapay?.flag;
  if (!flag) {
    return res.status(503).json({ error: { en: "This page is not set up yet.", bn: "এই পেজটি এখনো তৈরি হয়নি।" } });
  }
  // Accept the address the student is actually using, and the PUBLIC_URL address.
  const accepted = new Set([cleanName(req.hostname)]);
  if (process.env.PUBLIC_URL) accepted.add(cleanName(process.env.PUBLIC_URL));
  if (answer && accepted.has(answer)) {
    return res.json({
      correct: true,
      flag,
      message: {
        en: "Well spotted! This page is not takapay.com. Here is your flag:",
        bn: "দারুণ ধরেছ! এই পেজটি takapay.com নয়। এই নাও তোমার ফ্ল্যাগ:",
      },
    });
  }
  res.json({
    correct: false,
    message: {
      en: "Not quite. Look at the address bar at the very top of the browser and type exactly what it shows (without http://).",
      bn: "ঠিক হয়নি। ব্রাউজারের একদম ওপরের অ্যাড্রেস বারে তাকাও, এবং সেখানে যা লেখা আছে হুবহু লেখো (http:// ছাড়া)।",
    },
  });
});

module.exports = router;
