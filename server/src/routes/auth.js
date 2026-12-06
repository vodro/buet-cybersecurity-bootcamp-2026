const express = require("express");
const bcrypt = require("bcryptjs");
const rateLimit = require("express-rate-limit");
const db = require("../db");

const router = express.Router();

// A group must write its member names before it can play. Admins never need to.
async function needsMemberNames(user) {
  if (user.is_admin) return false;
  const { rowCount } = await db.query("SELECT 1 FROM group_members WHERE user_id = $1 LIMIT 1", [user.id]);
  return rowCount === 0;
}

const loginLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { en: "Too many tries. Wait a few minutes.", bn: "অনেকবার চেষ্টা করা হয়েছে। কয়েক মিনিট অপেক্ষা করো।" } },
});

router.post("/login", loginLimiter, async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: { en: "Enter username and password.", bn: "ইউজারনেম ও পাসওয়ার্ড লেখো।" } });
    }
    const { rows } = await db.query(
      "SELECT id, username, display_name, password_hash, is_admin FROM users WHERE lower(username) = lower($1)",
      [String(username).trim()]
    );
    const user = rows[0];
    if (!user || !(await bcrypt.compare(String(password), user.password_hash))) {
      return res.status(401).json({ error: { en: "Wrong username or password.", bn: "ইউজারনেম বা পাসওয়ার্ড ভুল।" } });
    }
    const needsMembers = await needsMemberNames(user);
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.user = {
        id: user.id, username: user.username, display_name: user.display_name,
        is_admin: user.is_admin, needs_members: needsMembers,
      };
      res.json({ user: req.session.user });
    });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("heatctf.sid");
    res.json({ ok: true });
  });
});

router.get("/me", async (req, res, next) => {
  try {
    const user = req.session.user;
    if (user) {
      user.needs_members = await needsMemberNames(user);
      req.session.user = user;
    }
    res.json({ user: user || null });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
