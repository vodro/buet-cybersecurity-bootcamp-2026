const express = require("express");
const db = require("../db");
const { requireLogin } = require("../auth");

const router = express.Router();
router.use(requireLogin);

const MAX_MEMBERS = 10;
const MAX_NAME = 60;

async function memberNames(userId) {
  const { rows } = await db.query("SELECT name FROM group_members WHERE user_id = $1 ORDER BY position", [userId]);
  return rows.map((r) => r.name);
}

// The group's member names
router.get("/", async (req, res, next) => {
  try {
    res.json({ names: await memberNames(req.session.user.id) });
  } catch (err) {
    next(err);
  }
});

// Save the group's member names (replaces the old list)
router.put("/", async (req, res, next) => {
  const client = await db.pool.connect();
  try {
    if (req.session.user.is_admin) {
      return res.status(400).json({ error: { en: "Admins do not have group members.", bn: "অ্যাডমিনের কোনো গ্রুপ সদস্য নেই।" } });
    }
    const raw = Array.isArray(req.body?.names) ? req.body.names : [];
    const names = raw.map((n) => String(n || "").replace(/\s+/g, " ").trim()).filter(Boolean);
    if (names.length === 0) {
      return res.status(400).json({ error: { en: "Write at least one member's name.", bn: "অন্তত একজন সদস্যের নাম লেখো।" } });
    }
    if (names.length > MAX_MEMBERS) {
      return res.status(400).json({ error: { en: `At most ${MAX_MEMBERS} members.`, bn: `সর্বোচ্চ ${MAX_MEMBERS} জন সদস্য।` } });
    }
    if (names.some((n) => n.length > MAX_NAME)) {
      return res.status(400).json({ error: { en: `Each name can be at most ${MAX_NAME} letters.`, bn: `প্রতিটি নাম সর্বোচ্চ ${MAX_NAME} অক্ষরের হতে পারে।` } });
    }

    const userId = req.session.user.id;
    await client.query("BEGIN");
    await client.query("DELETE FROM group_members WHERE user_id = $1", [userId]);
    for (let i = 0; i < names.length; i++) {
      await client.query("INSERT INTO group_members (user_id, position, name) VALUES ($1, $2, $3)", [userId, i + 1, names[i]]);
    }
    await client.query("COMMIT");

    req.session.user = { ...req.session.user, needs_members: false };
    res.json({ names, user: req.session.user });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    next(err);
  } finally {
    client.release();
  }
});

module.exports = { router, memberNames };
