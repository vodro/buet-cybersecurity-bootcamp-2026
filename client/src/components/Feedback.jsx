import { useState } from "react";
import { Box, Typography } from "@mui/material";
import { keyframes } from "@emotion/react";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import confetti from "canvas-confetti";

const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// ---------- keyframes ----------
const pop = keyframes`
  0%   { transform: scale(0) rotate(-45deg); opacity: 0; }
  60%  { transform: scale(1.25) rotate(8deg); opacity: 1; }
  80%  { transform: scale(0.92) rotate(-4deg); }
  100% { transform: scale(1) rotate(0); }
`;
const ring = keyframes`
  0%   { transform: scale(0.6); opacity: 0.7; }
  100% { transform: scale(1.9); opacity: 0; }
`;
const floatUp = keyframes`
  0%   { transform: translateY(12px); opacity: 0; }
  30%  { transform: translateY(0); opacity: 1; }
  100% { transform: translateY(-26px); opacity: 0; }
`;
const rise = keyframes`
  from { transform: translateY(10px); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
`;
export const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  15% { transform: translateX(-10px); }
  30% { transform: translateX(9px); }
  45% { transform: translateX(-7px); }
  60% { transform: translateX(5px); }
  75% { transform: translateX(-3px); }
`;
const wobble = keyframes`
  0%   { transform: scale(0.4); opacity: 0; }
  40%  { transform: scale(1.15) rotate(-12deg); opacity: 1; }
  60%  { transform: rotate(10deg); }
  80%  { transform: rotate(-6deg); }
  100% { transform: scale(1) rotate(0); }
`;

// ---------- confetti ----------
export function fireConfetti() {
  if (reducedMotion()) return;
  const colors = ["#2A9D8F", "#1F3A5F", "#F4A261", "#E9C46A", "#FFFFFF"];
  const base = { zIndex: 2000, colors, disableForReducedMotion: true };
  confetti({ ...base, particleCount: 90, spread: 75, startVelocity: 45, origin: { x: 0.5, y: 0.55 } });
  setTimeout(() => {
    confetti({ ...base, particleCount: 60, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } });
    confetti({ ...base, particleCount: 60, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } });
  }, 250);
}

const SUCCESS_LINES = [
  { bn: "অসাধারণ!", en: "Awesome!" },
  { bn: "দারুণ হয়েছে!", en: "Great job!" },
  { bn: "চমৎকার, হ্যাকার!", en: "Brilliant, hacker!" },
  { bn: "একদম ঠিক!", en: "Spot on!" },
];

// Big animated check mark, cheer text and "+10 points" floating up.
export function SuccessBurst({ points, fresh, practice = false }) {
  const [line] = useState(() => SUCCESS_LINES[Math.floor(Math.random() * SUCCESS_LINES.length)]);
  const anim = (a) => (fresh && !reducedMotion() ? a : "none");
  return (
    <Box sx={{ textAlign: "center", py: 2 }}>
      <Box sx={{ position: "relative", width: 96, height: 96, mx: "auto", mb: 2 }}>
        <Box sx={{ position: "absolute", inset: 0, borderRadius: "50%", border: "4px solid", borderColor: "success.main",
          animation: anim(`${ring} 1s ease-out 0.2s 2`), opacity: 0 }} />
        <Box sx={{ position: "absolute", inset: 0, borderRadius: "50%", bgcolor: "success.main", color: "white",
          display: "grid", placeItems: "center", boxShadow: "0 8px 24px rgba(46,125,50,0.35)",
          animation: anim(`${pop} 0.7s cubic-bezier(.2,.9,.3,1.2) both`) }}>
          <CheckRoundedIcon sx={{ fontSize: 60 }} />
        </Box>
        {fresh && !practice && points > 0 && (
          <Typography sx={{ position: "absolute", top: -6, right: -46, fontWeight: 800, color: "secondary.main", fontSize: 22,
            animation: anim(`${floatUp} 1.8s ease-out 0.3s both`) }}>
            +{points}
          </Typography>
        )}
      </Box>
      <Box sx={{ animation: anim(`${rise} 0.5s ease-out 0.35s both`) }}>
        <Typography variant="h5" sx={{ fontWeight: 800, color: "success.dark" }}>
          {fresh ? line.bn : "সমাধান হয়ে গেছে!"}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          {fresh ? line.en : "Already solved!"}
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          {practice
            ? "অনুশীলনে সঠিক উত্তর! কোনো নতুন পয়েন্ট নেই। / Correct in practice! No new points."
            : points === 0
            ? "বোনাস চ্যালেঞ্জ শেষ! এতে পয়েন্ট নেই, শুধু মজা। / Bonus challenge done! No points, just for fun."
            : `তোমাদের গ্রুপ ${points} পয়েন্ট পেয়েছে। / Your group earned ${points} points.`}
        </Typography>
      </Box>
    </Box>
  );
}

const FAIL_LINES = [
  { bn: "উফ! সঠিক হয়নি।", en: "Oops! Not quite." },
  { bn: "আরেকবার ভাবো!", en: "Think again!" },
  { bn: "প্রায় হয়ে এসেছে, আবার চেষ্টা করো!", en: "Keep trying, you can do it!" },
];

// Wobbling red cross with an encouraging line.
export function FailBadge({ attempt, noAttemptsLeft }) {
  const line = noAttemptsLeft
    ? { bn: "এই চ্যালেঞ্জে আর চেষ্টা বাকি নেই।", en: "No attempts left for this challenge." }
    : FAIL_LINES[attempt % FAIL_LINES.length];
  return (
    <Box key={attempt} sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 1.5, borderRadius: 2,
      bgcolor: "#FDECEA", border: "1px solid #F5C2C0", animation: reducedMotion() ? "none" : `${rise} 0.3s ease-out` }}>
      <Box sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: "50%", bgcolor: "error.main", color: "white",
        display: "grid", placeItems: "center", animation: reducedMotion() ? "none" : `${wobble} 0.6s ease-out` }}>
        <CloseRoundedIcon />
      </Box>
      <Box>
        <Typography sx={{ fontWeight: 700, color: "error.dark" }}>{line.bn}</Typography>
        <Typography variant="body2" color="text.secondary">{line.en}</Typography>
      </Box>
    </Box>
  );
}

export const shakeSx = (key) => (key > 0 && !reducedMotion() ? { animation: `${shake} 0.5s ease-in-out` } : {});
