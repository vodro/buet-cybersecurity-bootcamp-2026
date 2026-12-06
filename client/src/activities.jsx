// The cards on the home page (http://<server-ip>/).
// To add a card, copy one entry and change it:
//   path   - a page of this site, e.g. "/caesar-wheel"
//   href   - OR an outside link / file, e.g. "/slides/session-1.pdf" or "https://..." (opens in a new tab)
//   icon   - any icon from https://mui.com/material-ui/material-icons/
//   color  - the card's colour
//   badge  - optional small label in the corner
import FlagIcon from "@mui/icons-material/Flag";
import GppBadIcon from "@mui/icons-material/GppBad";
import MenuBookIcon from "@mui/icons-material/MenuBook";

export const HOME_TITLE = {
  bn: "HEAT সাইবার নিরাপত্তা বুটক্যাম্প",
  en: "HEAT Cybersecurity Bootcamp",
};

export const HOME_SUBTITLE = {
  bn: "একটি কার্ড বেছে নাও",
  en: "Choose a card to start",
};

export const ACTIVITIES = [
  {
    key: "ctf",
    path: "/ctf",
    icon: FlagIcon,
    color: "#1F3A5F",
    title: { bn: "ক্যাপচার দ্য ফ্ল্যাগ (CTF)", en: "Capture the Flag (CTF)" },
    description: {
      bn: "দলগতভাবে ধাঁধা সমাধান করো, ফ্ল্যাগ খুঁজে পয়েন্ট জেতো।",
      en: "Solve puzzles as a group, find flags and win points.",
    },
    badge: { bn: "লগইন লাগবে", en: "Login needed" },
  },
  {
    key: "spot-the-scam",
    path: "/spot-the-scam",
    icon: GppBadIcon,
    color: "#C0392B",
    title: { bn: "প্রতারণা ধরো", en: "Spot the Scam" },
    description: {
      bn: "এসএমএস আর লিংক দেখে বলো কোনটি আসল আর কোনটি ভুয়া।",
      en: "Look at SMS messages and links and decide which are real and which are scams.",
    },
    badge: { bn: "লগইন লাগবে না", en: "No login" },
  },
  {
    key: "materials",
    path: "/materials",
    icon: MenuBookIcon,
    color: "#2A9D8F",
    title: { bn: "উপকরণ", en: "Materials" },
    description: {
      bn: "আজকের সব স্লাইড আর হ্যান্ডআউট, পিডিএফ আকারে।",
      en: "Today's slides and handouts as PDF files.",
    },
    badge: { bn: "লগইন লাগবে না", en: "No login" },
  },
];
