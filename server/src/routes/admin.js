const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db");
const { requireLogin, requireAdmin } = require("../auth");
const { scores } = require("./scoreboard");
const { baseUrl } = require("../baseUrl");
const { solutionsOpen, setSetting } = require("../settings");

const router = express.Router();
router.use(requireLogin, requireAdmin);

// Passwords of group accounts, for the admin table and login cards
async function cardPasswords() {
  const { rows } = await db.query("SELECT id, card_password FROM users WHERE NOT is_admin");
  return new Map(rows.map((r) => [r.id, r.card_password]));
}

// All group accounts with their scores
router.get("/users", async (req, res, next) => {
  try {
    const pw = await cardPasswords();
    const { rows: memberRows } = await db.query("SELECT user_id, name FROM group_members ORDER BY user_id, position");
    const members = new Map();
    memberRows.forEach((m) => members.set(m.user_id, [...(members.get(m.user_id) || []), m.name]));
    const users = (await scores()).map((u) => ({ ...u, card_password: pw.get(u.id) ?? null, members: members.get(u.id) || [] }));
    users.sort((a, b) => a.display_name.localeCompare(b.display_name, "en", { numeric: true }));
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

// Data for the printable login cards
router.get("/cards", async (req, res, next) => {
  try {
    const { rows } = await db.query(
      "SELECT username, display_name, card_password FROM users WHERE NOT is_admin ORDER BY display_name"
    );
    rows.sort((a, b) => a.display_name.localeCompare(b.display_name, "en", { numeric: true }));
    res.json({ url: baseUrl(req), cards: rows });
  } catch (err) {
    next(err);
  }
});

// Create a group account
router.post("/users", async (req, res, next) => {
  try {
    const username = String(req.body?.username || "").trim().toLowerCase();
    const displayName = String(req.body?.display_name || "").trim();
    const password = String(req.body?.password || "");
    if (!/^[a-z0-9_-]{3,30}$/.test(username)) {
      return res.status(400).json({ error: { en: "Username: 3–30 letters, numbers, - or _.", bn: "ইউজারনেম: ৩–৩০টি অক্ষর, সংখ্যা, - বা _।" } });
    }
    if (!displayName) {
      return res.status(400).json({ error: { en: "Enter a group name.", bn: "গ্রুপের নাম লেখো।" } });
    }
    if (password.length < 2) {
      return res.status(400).json({ error: { en: "Password must be at least 2 characters.", bn: "পাসওয়ার্ড কমপক্ষে ২ অক্ষরের হতে হবে।" } });
    }
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await db.query(
      `INSERT INTO users (username, display_name, password_hash, card_password) VALUES ($1, $2, $3, $4)
       ON CONFLICT (username) DO NOTHING RETURNING id`,
      [username, displayName, hash, password]
    );
    if (rows.length === 0) {
      return res.status(409).json({ error: { en: "That username is already taken.", bn: "এই ইউজারনেমটি আগে থেকেই আছে।" } });
    }
    res.status(201).json({ id: rows[0].id });
  } catch (err) {
    next(err);
  }
});

// Switches for the whole site. solutions_open: groups can read every challenge's solution
// (and further answers are practice only, with no points).
router.get("/settings", async (req, res, next) => {
  try {
    res.json({ solutions_open: await solutionsOpen() });
  } catch (err) {
    next(err);
  }
});

router.put("/settings", async (req, res, next) => {
  try {
    const open = req.body?.solutions_open;
    if (typeof open !== "boolean") {
      return res.status(400).json({ error: { en: "solutions_open must be true or false.", bn: "solutions_open হবে true অথবা false।" } });
    }
    await setSetting("solutions_open", open ? "true" : "false");
    console.log(`Solutions ${open ? "OPENED" : "closed"} by ${req.session.user.username}.`);
    res.json({ solutions_open: open });
  } catch (err) {
    next(err);
  }
});

// Delete a group account (admins cannot be deleted here)
router.delete("/users/:id", async (req, res, next) => {
  try {
    const result = await db.query("DELETE FROM users WHERE id = $1 AND NOT is_admin", [Number(req.params.id)]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: { en: "Group not found.", bn: "গ্রুপটি পাওয়া যায়নি।" } });
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
