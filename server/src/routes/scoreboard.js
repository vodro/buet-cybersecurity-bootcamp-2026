const express = require("express");
const db = require("../db");
const { requireLogin } = require("../auth");

const router = express.Router();

// Shared by the scoreboard and the admin page.
async function scores() {
  const { rows } = await db.query(
    `SELECT u.id, u.username, u.display_name,
            COUNT(s.id)::int AS solved,
            COALESCE(SUM(c.points), 0)::int AS points,
            MAX(s.created_at) AS last_solve
       FROM users u
       -- Bonus challenges (0 points) don't count: not in solved, points or the tie-break time.
       LEFT JOIN (submissions s JOIN challenges c ON c.id = s.challenge_id AND c.points > 0)
              ON s.user_id = u.id AND s.correct
      WHERE NOT u.is_admin
      GROUP BY u.id
      ORDER BY points DESC, last_solve ASC NULLS LAST, u.display_name`
  );
  return rows;
}

router.get("/", requireLogin, async (req, res, next) => {
  try {
    const rows = await scores();
    const { rows: memberRows } = await db.query("SELECT user_id, name FROM group_members ORDER BY user_id, position");
    const members = new Map();
    memberRows.forEach((m) => members.set(m.user_id, [...(members.get(m.user_id) || []), m.name]));
    res.json({
      scoreboard: rows.map((r, i) => ({
        rank: i + 1, name: r.display_name, members: members.get(r.id) || [],
        solved: r.solved, points: r.points, last_solve: r.last_solve,
      })),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = { router, scores };
