// APIs behind the challenge web pages: the DNS phonebook (challenge 3)
// and the fake TakaPay prize page (challenge 8). Their answers live in
// data/challenges.json under "pages", never in the public code.
const express = require("express");
const rateLimit = require("express-rate-limit");
const { getPages } = require("../setup");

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

// Turn "HTTP://www.MySchool.example/home" into "www.myschool.example"
const cleanName = (s) =>
  String(s || "").trim().toLowerCase().replace(/^[a-z]+:\/\//, "").split(/[/?#]/)[0].replace(/:\d+$/, "").replace(/\.$/, "");

// DNS phonebook lookup
router.get("/dns", (req, res) => {
  const name = cleanName(req.query.name);
  if (!name) {
    return res.status(400).json({ error: { en: "Type a website name.", bn: "একটি ওয়েবসাইটের নাম লেখো।" } });
  }
  const records = getPages().dns?.records || {};
  const table = Object.fromEntries(Object.entries(records).map(([k, v]) => [cleanName(k), v]));
  const ip = table[name] ?? table[`www.${name}`] ?? table[name.replace(/^www\./, "")];
  if (!ip) {
    return res.json({ found: false, name });
  }
  res.json({ found: true, name: table[name] ? name : Object.keys(table).find((k) => table[k] === ip), ip });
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
