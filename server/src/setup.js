// Runs on every start: creates tables, the admin account and loads challenges.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const db = require("./db");

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "..", "data");

async function createSchema() {
  const sql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  await db.query(sql);
}

async function ensureAdmin() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) {
    console.warn("ADMIN_USERNAME / ADMIN_PASSWORD not set: no admin account created.");
    return;
  }
  const existing = await db.query("SELECT id FROM users WHERE username = $1", [username]);
  if (existing.rowCount === 0) {
    const hash = await bcrypt.hash(password, 10);
    await db.query(
      "INSERT INTO users (username, display_name, password_hash, is_admin) VALUES ($1, $2, $3, TRUE)",
      [username, "Admin", hash]
    );
    console.log(`Admin account "${username}" created.`);
  }
}

// Creates the default group accounts G01, G02, ... once, each with a random 2-digit password.
// A settings flag makes sure deleted groups are not re-created on the next start.
async function ensureDefaultGroups() {
  const count = Number(process.env.DEFAULT_GROUPS ?? 20);
  if (!count) return;
  const done = await db.query("SELECT 1 FROM settings WHERE key = 'default_groups_created'");
  if (done.rowCount) return;

  const prefix = (process.env.GROUP_PREFIX || "G").trim();
  for (let i = 1; i <= count; i++) {
    const name = `${prefix}${String(i).padStart(2, "0")}`;
    const password = String(10 + crypto.randomInt(90)); // 10–99
    const hash = await bcrypt.hash(password, 10);
    await db.query(
      `INSERT INTO users (username, display_name, password_hash, card_password)
       VALUES ($1, $2, $3, $4) ON CONFLICT (username) DO NOTHING`,
      [name.toLowerCase(), name, hash, password]
    );
  }
  await db.query("INSERT INTO settings (key, value) VALUES ('default_groups_created', now()::text) ON CONFLICT DO NOTHING");
  console.log(`Created ${count} default group accounts (${prefix}01–${prefix}${String(count).padStart(2, "0")}).`);
}

// The challenges: data/challenges.json. Falls back to the example file if it is missing.
function readChallengeFile() {
  for (const name of ["challenges.json", "challenges.example.json"]) {
    const file = path.join(DATA_DIR, name);
    if (fs.existsSync(file)) {
      if (name !== "challenges.json") {
        console.warn("Using challenges.example.json: these are NOT the real flags.");
      }
      return JSON.parse(fs.readFileSync(file, "utf8"));
    }
  }
  console.warn(`No challenge file found in ${DATA_DIR}.`);
  return { challenges: [] };
}

// Settings for the challenge web pages (DNS phonebook, TakaPay), from the same private file.
let pagesConfig = {};
const getPages = () => pagesConfig;

async function loadChallenges() {
  const file = readChallengeFile();
  const { challenges } = file;
  pagesConfig = file.pages || {};
  for (const c of challenges) {
    await db.query(
      `INSERT INTO challenges
         (slug, sort_order, points, max_attempts, title_en, title_bn,
          description_en, description_bn, hint_en, hint_bn, flag, visible, dns_flag,
          solution_en, solution_bn)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
       ON CONFLICT (slug) DO UPDATE SET
         sort_order = EXCLUDED.sort_order, points = EXCLUDED.points,
         max_attempts = EXCLUDED.max_attempts,
         title_en = EXCLUDED.title_en, title_bn = EXCLUDED.title_bn,
         description_en = EXCLUDED.description_en, description_bn = EXCLUDED.description_bn,
         hint_en = EXCLUDED.hint_en, hint_bn = EXCLUDED.hint_bn,
         flag = EXCLUDED.flag, visible = EXCLUDED.visible, dns_flag = EXCLUDED.dns_flag,
         solution_en = EXCLUDED.solution_en, solution_bn = EXCLUDED.solution_bn`,
      [
        c.slug, c.order ?? 0, c.points ?? 10, c.max_attempts ?? null,
        c.title.en, c.title.bn, c.description.en, c.description.bn,
        c.hint?.en ?? null, c.hint?.bn ?? null, c.flag, c.visible ?? true, c.dns_flag ?? null,
        c.solution?.en ?? null, c.solution?.bn ?? null,
      ]
    );
  }
  // The file is the full list: a challenge that is no longer in it is hidden (points already won
  // for it stay on the scoreboard). This also clears out the two examples if the server once
  // started without the real file.
  if (challenges.length) {
    const { rows } = await db.query(
      "UPDATE challenges SET visible = FALSE WHERE visible AND NOT (slug = ANY($1::text[])) RETURNING slug",
      [challenges.map((c) => c.slug)]
    );
    if (rows.length) console.log(`Hidden (not in the challenge file): ${rows.map((r) => r.slug).join(", ")}`);
  }
  console.log(`Loaded ${challenges.length} challenges.`);
}

async function setup() {
  await createSchema();
  await ensureAdmin();
  await ensureDefaultGroups();
  await loadChallenges();
}

module.exports = { setup, getPages };
