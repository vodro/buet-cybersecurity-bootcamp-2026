const path = require("path");
const fs = require("fs");
const express = require("express");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);
const { pool } = require("./db");
const { setup } = require("./setup");

const PORT = Number(process.env.PORT || 3000);
if (!process.env.SESSION_SECRET) throw new Error("SESSION_SECRET is not set");

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "20kb" }));

app.use(
  session({
    name: "heatctf.sid",
    store: new PgSession({ pool, createTableIfMissing: true }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false, // the lab server runs on plain http (local IP)
      maxAge: 12 * 60 * 60 * 1000,
    },
  })
);

app.get("/api/config", (req, res) => {
  res.json({
    name: {
      en: process.env.CTF_NAME_EN || "HEAT Cybersecurity CTF",
      bn: process.env.CTF_NAME_BN || "HEAT সাইবার নিরাপত্তা সিটিএফ",
    },
  });
});
app.use("/api/auth", require("./routes/auth"));
app.use("/api/members", require("./routes/members").router);
app.use("/api/pages", require("./routes/pages"));
app.use("/api/challenges", require("./routes/challenges"));
app.use("/api/scoreboard", require("./routes/scoreboard").router);
app.use("/api/admin", require("./routes/admin"));
const materials = require("./routes/materials");
app.use("/api/materials", materials.router);
app.use("/api", (req, res) => res.status(404).json({ error: { en: "Not found.", bn: "পাওয়া যায়নি।" } }));

// PDFs for the Materials page (only the files listed in materials/materials.json)
app.use("/files", materials.fileRouter);

// Built React app
const PUBLIC_DIR = path.join(__dirname, "..", "public");
if (fs.existsSync(PUBLIC_DIR)) {
  app.use(express.static(PUBLIC_DIR));
  app.get("*", (req, res) => res.sendFile(path.join(PUBLIC_DIR, "index.html")));
}

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: { en: "Something went wrong on the server.", bn: "সার্ভারে কোনো সমস্যা হয়েছে।" } });
});

setup()
  .then(() => app.listen(PORT, () => console.log(`HEAT CTF running on port ${PORT}`)))
  .catch((err) => {
    console.error("Startup failed:", err);
    process.exit(1);
  });
