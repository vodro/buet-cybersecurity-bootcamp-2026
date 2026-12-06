// The "Materials" page: slides and handouts as PDF files.
// The PDFs are NOT in the public repo. They live in materials/ (gitignored), which is
// mounted read-only into the container. materials/materials.json lists what is shown, and to whom:
//   "for": "everyone"  - anyone on the lab network, no login
//   "for": "admin"     - facilitators only (log in with the admin account); this is the default
// Only files named in that list are ever served, and a file whose name contains "PRIVATE" never is.
const fs = require("fs");
const path = require("path");
const express = require("express");

const MATERIALS_DIR = process.env.MATERIALS_DIR || path.join(__dirname, "..", "..", "materials");

// Read on every request, so a new list or a rebuilt PDF shows up without a restart.
function readList() {
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(MATERIALS_DIR, "materials.json"), "utf8"));
    const items = (Array.isArray(raw.items) ? raw.items : []).filter(
      (it) => typeof it.file === "string" && path.basename(it.file) === it.file && !/private/i.test(it.file)
    );
    return { groups: Array.isArray(raw.groups) ? raw.groups : [], items };
  } catch (err) {
    if (err.code !== "ENOENT") console.error("materials.json:", err.message);
    return { groups: [], items: [] };
  }
}

const isAdmin = (req) => !!req.session?.user?.is_admin;
const canSee = (it, req) => (it.for ?? "admin") === "everyone" || isAdmin(req);

// GET /api/materials - the list this visitor may see
const router = express.Router();
router.get("/", (req, res) => {
  const { groups, items } = readList();
  const visible = items
    .filter((it) => canSee(it, req))
    .map((it) => {
      let size;
      try {
        size = fs.statSync(path.join(MATERIALS_DIR, it.file)).size;
      } catch {
        return null; // listed but not copied yet
      }
      return {
        file: it.file,
        url: `/files/${encodeURIComponent(it.file)}`,
        group: it.group ?? null,
        title: it.title,
        description: it.description ?? null,
        time: it.time ?? null,
        for: it.for ?? "admin",
        size,
      };
    })
    .filter(Boolean);
  res.json({ admin: isAdmin(req), groups, items: visible });
});

// GET /files/<name>.pdf - the file itself, opened in the browser
const fileRouter = express.Router();
fileRouter.get("/:name", (req, res) => {
  const it = readList().items.find((x) => x.file === req.params.name);
  if (!it || !canSee(it, req)) return res.status(404).send("Not found");
  res.sendFile(
    it.file,
    {
      root: MATERIALS_DIR,
      dotfiles: "deny",
      headers: {
        "Content-Disposition": `inline; filename="${it.file}"`,
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
      },
    },
    (err) => {
      if (err && !res.headersSent) res.status(404).send("Not found");
    }
  );
});

module.exports = { router, fileRouter };
