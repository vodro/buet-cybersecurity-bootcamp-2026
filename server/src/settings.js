// Small key/value switches kept in the settings table (they survive restarts).
const db = require("./db");

async function getSetting(key) {
  const { rows } = await db.query("SELECT value FROM settings WHERE key = $1", [key]);
  return rows[0]?.value ?? null;
}

async function setSetting(key, value) {
  await db.query(
    "INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
    [key, String(value)]
  );
}

// When the admin opens the solutions, every group can read each challenge's solution.
// Off by default; turn it on only after the contest.
const solutionsOpen = async () => (await getSetting("solutions_open")) === "true";

module.exports = { getSetting, setSetting, solutionsOpen };
