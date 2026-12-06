import { useEffect, useState } from "react";
import { Alert, Avatar, Box, Button, CircularProgress, LinearProgress, Stack, Typography } from "@mui/material";
import { keyframes } from "@emotion/react";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import GppBadIcon from "@mui/icons-material/GppBad";
import ReplayIcon from "@mui/icons-material/Replay";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SignalCellularAltIcon from "@mui/icons-material/SignalCellularAlt";
import BatteryFullIcon from "@mui/icons-material/BatteryFull";
import { api } from "../api";
import { Bi } from "../components/Bi";
import { fireConfetti, shake } from "../components/Feedback";

// Session 3 practice: "Spot the Scam". No login, no points.
// One message at a time: choose Real or Fake, see the answer and why, then the next one.

const pop = keyframes`
  0% { transform: scale(0.3); opacity: 0; }
  60% { transform: scale(1.2); opacity: 1; }
  100% { transform: scale(1); }
`;
const slideIn = keyframes`
  from { transform: translateX(24px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
`;

const BN = "০১২৩৪৫৬৭৮৯";
const bn = (n) => String(n).replace(/\d/g, (d) => BN[d]);
const COLORS = ["#2A9D8F", "#1F3A5F", "#E76F51", "#8E44AD", "#F4A261", "#457B9D", "#C0392B", "#6D597A"];
const LABEL = { real: { bn: "আসল", en: "Real" }, fake: { bn: "ভুয়া", en: "Fake" } };

function Phone({ children }) {
  return (
    <Box sx={{ bgcolor: "#F7F9FB", borderRadius: "28px", border: "8px solid #111", overflow: "hidden", boxShadow: "0 16px 40px rgba(0,0,0,0.35)" }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 2.5, pt: 1, pb: 0.5, fontSize: 13, fontWeight: 700 }}>
        <span>10:05</span>
        <Stack direction="row" spacing={0.5}><SignalCellularAltIcon sx={{ fontSize: 16 }} /><BatteryFullIcon sx={{ fontSize: 16, transform: "rotate(90deg)" }} /></Stack>
      </Stack>
      {children}
    </Box>
  );
}

function Message({ m, index }) {
  const isNumber = /^\+?\d/.test(m.from);
  return (
    <Box sx={{ p: 2, animation: `${slideIn} 0.35s ease-out` }} key={m.id}>
      <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 1.5, pb: 1.25, borderBottom: "1px solid #E3E8EE" }}>
        <Avatar sx={{ bgcolor: COLORS[index % COLORS.length] }}>{isNumber ? "#" : m.from.charAt(0).toUpperCase()}</Avatar>
        <Box sx={{ flexGrow: 1 }}>
          <Typography sx={{ fontWeight: 700, fontFamily: isNumber ? "monospace" : undefined }}>{m.from}</Typography>
          <Typography variant="caption" color="text.secondary">{m.time}</Typography>
        </Box>
      </Stack>
      <Box sx={{ bgcolor: "#E9EDF2", borderRadius: "4px 18px 18px 18px", px: 2, py: 1.5, maxWidth: "92%" }}>
        <Typography sx={{ lineHeight: 1.55, overflowWrap: "anywhere" }}>{m.text.bn}</Typography>
        {m.text.en !== m.text.bn && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, overflowWrap: "anywhere" }}>{m.text.en}</Typography>
        )}
      </Box>
    </Box>
  );
}

function Feedback({ result }) {
  const ok = result.correct;
  const ans = LABEL[result.answer];
  return (
    <Box sx={{ border: "2px solid", borderColor: ok ? "success.main" : "error.main", bgcolor: ok ? "#EAF6EC" : "#FDECEA",
      borderRadius: 3, p: 2, animation: ok ? "none" : `${shake} 0.5s ease-in-out` }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
        <Box sx={{ width: 44, height: 44, borderRadius: "50%", bgcolor: ok ? "success.main" : "error.main", color: "white",
          display: "grid", placeItems: "center", flexShrink: 0, animation: `${pop} 0.5s ease-out` }}>
          {ok ? <CheckRoundedIcon /> : <CloseRoundedIcon />}
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 800, color: ok ? "success.dark" : "error.dark" }}>
            {ok ? `ঠিক! এটি একটি ${ans.bn} বার্তা।` : `ভুল! সঠিক উত্তর: ${ans.bn}।`}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {ok ? `Correct! This message is ${ans.en}.` : `Not quite! The right answer: ${ans.en}.`}
          </Typography>
        </Box>
      </Stack>
      <Typography sx={{ fontWeight: 600 }}>{result.clue.bn}</Typography>
      <Typography variant="body2" color="text.secondary">{result.clue.en}</Typography>
    </Box>
  );
}

function Finish({ score, total, onRestart }) {
  const great = score >= total - 1;
  const good = score >= Math.ceil(total / 2);
  useEffect(() => {
    if (good) fireConfetti();
  }, [good]);
  const title = great
    ? { bn: "অসাধারণ! তুমি একজন প্রতারণা-শিকারি!", en: "Amazing! You are a scam hunter!" }
    : good
      ? { bn: "ভালো হয়েছে! আরেকটু অনুশীলন করো।", en: "Good job! A little more practice." }
      : { bn: "চিন্তা নেই, আবার চেষ্টা করো!", en: "No worries, try again!" };
  return (
    <Stack spacing={2.5} alignItems="center" textAlign="center" sx={{ p: 3 }}>
      <Box sx={{ width: 120, height: 120, borderRadius: "50%", bgcolor: great ? "success.main" : good ? "secondary.main" : "warning.main",
        color: "white", display: "grid", placeItems: "center", animation: `${pop} 0.7s ease-out`, boxShadow: "0 8px 24px rgba(0,0,0,0.2)" }}>
        <Box>
          <Typography sx={{ fontSize: 40, fontWeight: 900, lineHeight: 1 }}>{bn(score)}/{bn(total)}</Typography>
          <Typography sx={{ fontSize: 13, opacity: 0.9 }}>{score}/{total}</Typography>
        </Box>
      </Box>
      <Bi variant="h6" bn={title.bn} en={title.en} />
      <Box sx={{ textAlign: "left", bgcolor: "#FFF4D6", borderRadius: 3, p: 2, width: "100%" }}>
        <Typography sx={{ fontWeight: 700, mb: 1 }}>৩টি সোনালি নিয়ম / 3 golden rules</Typography>
        <Box component="ol" sx={{ m: 0, pl: 2.5, lineHeight: 1.7 }}>
          <li>কখনো OTP বা পিন কাউকে দেবে না। <Typography component="span" variant="body2" color="text.secondary">Never share an OTP or PIN.</Typography></li>
          <li>ক্লিক করার আগে লিংক দেখো। <Typography component="span" variant="body2" color="text.secondary">Check the link before clicking.</Typography></li>
          <li>সন্দেহ হলে অফিসিয়াল নম্বরে নিজে ফোন করো। <Typography component="span" variant="body2" color="text.secondary">If unsure, call the official number yourself.</Typography></li>
        </Box>
      </Box>
      <Button variant="contained" color="secondary" size="large" startIcon={<ReplayIcon />} onClick={onRestart}>
        আবার খেলো / Play again
      </Button>
    </Stack>
  );
}

export default function SpotTheScam() {
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState(null);
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [score, setScore] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    document.title = "Spot the Scam";
    api("/pages/scam").then((d) => setMessages(d.messages)).catch((err) => setError(err.bi));
    return () => { document.title = "HEAT CTF"; };
  }, []);

  const answer = async (choice) => {
    setBusy(true);
    try {
      const d = await api("/pages/scam/check", { method: "POST", body: { id: messages[index].id, answer: choice } });
      setResult(d);
      if (d.correct) setScore((s) => s + 1);
    } catch (err) {
      setError(err.bi);
    } finally {
      setBusy(false);
    }
  };

  const next = () => {
    setResult(null);
    if (index + 1 >= messages.length) setDone(true);
    else setIndex(index + 1);
  };

  const restart = () => {
    setIndex(0);
    setScore(0);
    setResult(null);
    setDone(false);
  };

  const total = messages?.length || 0;

  return (
    <Box sx={{ minHeight: "100vh", background: "linear-gradient(160deg, #1F3A5F 0%, #2A9D8F 130%)", py: { xs: 2, sm: 4 }, px: 1.5 }}>
      <Box sx={{ maxWidth: 480, mx: "auto" }}>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ color: "white", mb: 2 }}>
          <GppBadIcon sx={{ fontSize: 36 }} />
          <Bi variant="h5" color="inherit" bn="প্রতারণা ধরো" en="Spot the Scam" />
        </Stack>

        {error && <Alert severity="error" sx={{ mb: 2 }}><Bi variant="body2" bn={error.bn} en={error.en} /></Alert>}
        {!messages && !error && <Box sx={{ display: "grid", placeItems: "center", py: 8 }}><CircularProgress sx={{ color: "white" }} /></Box>}

        {messages && !done && (
          <>
            <Stack direction="row" justifyContent="space-between" sx={{ color: "white", mb: 0.75 }}>
              <Typography variant="body2">{`প্রশ্ন ${bn(index + 1)} / ${bn(total)} — Question ${index + 1} of ${total}`}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>{`সঠিক / Correct: ${score}`}</Typography>
            </Stack>
            <LinearProgress variant="determinate" value={((index + (result ? 1 : 0)) / total) * 100}
              sx={{ height: 8, borderRadius: 4, mb: 2, bgcolor: "rgba(255,255,255,0.25)", "& .MuiLinearProgress-bar": { bgcolor: "#F2B705" } }} />

            <Phone>
              <Message m={messages[index]} index={index} />
              <Box sx={{ px: 2, pb: 2 }}>
                {!result ? (
                  <Stack spacing={1.25}>
                    <Bi variant="body2" align="center" bn="এই বার্তাটি আসল নাকি ভুয়া?" en="Is this message real or a scam?" />
                    <Stack direction="row" spacing={1.5}>
                      <Button fullWidth size="large" variant="contained" color="success" startIcon={<VerifiedUserIcon />}
                        disabled={busy} onClick={() => answer("real")} sx={{ py: 1.5 }}>
                        আসল / Real
                      </Button>
                      <Button fullWidth size="large" variant="contained" color="error" startIcon={<GppBadIcon />}
                        disabled={busy} onClick={() => answer("fake")} sx={{ py: 1.5 }}>
                        ভুয়া / Fake
                      </Button>
                    </Stack>
                  </Stack>
                ) : (
                  <Stack spacing={1.5}>
                    <Feedback result={result} />
                    <Button fullWidth size="large" variant="contained" endIcon={<ArrowForwardIcon />} onClick={next} autoFocus>
                      {index + 1 >= total ? "ফলাফল দেখো / See result" : "পরের বার্তা / Next message"}
                    </Button>
                  </Stack>
                )}
              </Box>
            </Phone>
          </>
        )}

        {messages && done && (
          <Phone>
            <Finish score={score} total={total} onRestart={restart} />
          </Phone>
        )}
      </Box>
    </Box>
  );
}
