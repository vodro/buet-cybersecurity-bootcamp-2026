import { useCallback, useEffect, useState } from "react";
import { Alert, Avatar, Box, Button, ButtonBase, Card, CircularProgress, Link, Stack, Tooltip, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { keyframes } from "@emotion/react";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import GppBadIcon from "@mui/icons-material/GppBad";
import ReplayIcon from "@mui/icons-material/Replay";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import SmsIcon from "@mui/icons-material/Sms";
import { api } from "../api";
import { Bi } from "../components/Bi";
import { fireConfetti, shake } from "../components/Feedback";

// Session 3 practice: "Spot the Scam". No login, no points.
// Each message is a card. Students move with Previous / Next (or the number dots),
// choose Real or Fake, and see the answer and why. Answers stay when going back.

const pop = keyframes`
  0% { transform: scale(0.3); opacity: 0; }
  60% { transform: scale(1.2); opacity: 1; }
  100% { transform: scale(1); }
`;
const fromRight = keyframes`from { transform: translateX(40px); opacity: 0; } to { transform: translateX(0); opacity: 1; }`;
const fromLeft = keyframes`from { transform: translateX(-40px); opacity: 0; } to { transform: translateX(0); opacity: 1; }`;

const BN = "০১২৩৪৫৬৭৮৯";
const bn = (n) => String(n).replace(/\d/g, (d) => BN[d]);
const COLORS = ["#2A9D8F", "#1F3A5F", "#E76F51", "#8E44AD", "#F4A261", "#457B9D", "#C0392B", "#6D597A"];
const LABEL = { real: { bn: "আসল", en: "Real" }, fake: { bn: "ভুয়া", en: "Fake" } };

function Feedback({ result }) {
  const ok = result.correct;
  const ans = LABEL[result.answer];
  return (
    <Box sx={{ border: "2px solid", borderColor: ok ? "success.main" : "error.main", bgcolor: ok ? "#EAF6EC" : "#FDECEA",
      borderRadius: 3, p: 2, animation: result.fresh && !ok ? `${shake} 0.5s ease-in-out` : "none" }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
        <Box sx={{ width: 44, height: 44, borderRadius: "50%", bgcolor: ok ? "success.main" : "error.main", color: "white",
          display: "grid", placeItems: "center", flexShrink: 0, animation: result.fresh ? `${pop} 0.5s ease-out` : "none" }}>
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

function ProblemCard({ m, index, total, result, busy, onAnswer, dir }) {
  const isNumber = /^\+?\d/.test(m.from);
  return (
    <Card key={m.id} sx={{ borderRadius: 4, border: "none", boxShadow: "0 14px 40px rgba(0,0,0,0.3)", overflow: "hidden",
      animation: `${dir < 0 ? fromLeft : fromRight} 0.3s ease-out` }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center"
        sx={{ bgcolor: "primary.main", color: "white", px: 2.5, py: 1.5, borderBottom: "3px solid", borderColor: "secondary.main" }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <SmsIcon fontSize="small" />
          <Typography sx={{ fontWeight: 700 }}>{`সমস্যা ${bn(index + 1)} / Problem ${index + 1}`}</Typography>
        </Stack>
        <Typography variant="body2" sx={{ opacity: 0.85 }}>{`${bn(index + 1)}/${bn(total)}`}</Typography>
      </Stack>

      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 1.5 }}>
          <Avatar sx={{ bgcolor: COLORS[index % COLORS.length] }}>{isNumber ? "#" : m.from.charAt(0).toUpperCase()}</Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography sx={{ fontWeight: 700, fontFamily: isNumber ? "monospace" : undefined }}>{m.from}</Typography>
            <Typography variant="caption" color="text.secondary">{m.time}</Typography>
          </Box>
        </Stack>
        <Box sx={{ bgcolor: "#E9EDF2", borderRadius: "4px 18px 18px 18px", px: 2, py: 1.5, mb: 2 }}>
          <Typography sx={{ lineHeight: 1.6, overflowWrap: "anywhere" }}>{m.text.bn}</Typography>
          {m.text.en !== m.text.bn && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, overflowWrap: "anywhere" }}>{m.text.en}</Typography>
          )}
        </Box>

        {!result ? (
          <Stack spacing={1.25}>
            <Bi variant="body2" align="center" bn="এই বার্তাটি আসল নাকি ভুয়া?" en="Is this message real or a scam?" />
            <Stack direction="row" spacing={1.5}>
              <Button fullWidth size="large" variant="contained" color="success" startIcon={<VerifiedUserIcon />}
                disabled={busy} onClick={() => onAnswer("real")} sx={{ py: 1.4 }}>
                আসল / Real
              </Button>
              <Button fullWidth size="large" variant="contained" color="error" startIcon={<GppBadIcon />}
                disabled={busy} onClick={() => onAnswer("fake")} sx={{ py: 1.4 }}>
                ভুয়া / Fake
              </Button>
            </Stack>
          </Stack>
        ) : (
          <Feedback result={result} />
        )}
      </Box>
    </Card>
  );
}

function Dots({ messages, results, index, onJump }) {
  return (
    <Stack direction="row" spacing={1} justifyContent="center" useFlexGap flexWrap="wrap">
      {messages.map((m, i) => {
        const r = results[m.id];
        const bg = r ? (r.correct ? "#2E7D32" : "#C62828") : "rgba(255,255,255,0.25)";
        return (
          <Tooltip key={m.id} title={`সমস্যা ${bn(i + 1)} / Problem ${i + 1}`}>
            <ButtonBase onClick={() => onJump(i)} aria-label={`Problem ${i + 1}`}
              sx={{ width: 34, height: 34, borderRadius: "50%", bgcolor: bg, color: "white", fontWeight: 700,
                outline: i === index ? "3px solid #F2B705" : "none", outlineOffset: 2 }}>
              {bn(i + 1)}
            </ButtonBase>
          </Tooltip>
        );
      })}
    </Stack>
  );
}

function Finish({ score, total, onRestart, onReview }) {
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
    <Card sx={{ borderRadius: 4, border: "none", boxShadow: "0 14px 40px rgba(0,0,0,0.3)", animation: `${fromRight} 0.3s ease-out` }}>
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
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={onReview} sx={{ whiteSpace: "nowrap" }}>আবার দেখো / Review</Button>
          <Button variant="contained" color="secondary" startIcon={<ReplayIcon />} onClick={onRestart} sx={{ whiteSpace: "nowrap" }}>আবার খেলো / Play again</Button>
        </Stack>
      </Stack>
    </Card>
  );
}

export default function SpotTheScam() {
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState(null);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [results, setResults] = useState({}); // id -> { correct, answer, clue, fresh }
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    document.title = "Spot the Scam";
    api("/pages/scam").then((d) => setMessages(d.messages)).catch((err) => setError(err.bi));
    return () => { document.title = "HEAT CTF"; };
  }, []);

  const total = messages?.length || 0;
  const answered = messages ? messages.filter((m) => results[m.id]).length : 0;
  const score = messages ? messages.filter((m) => results[m.id]?.correct).length : 0;

  const go = useCallback((i) => {
    if (!messages || i < 0 || i >= messages.length) return;
    setDir(i < index ? -1 : 1);
    setIndex(i);
    setFinished(false);
    // old answers are shown calmly, without replaying the animation
    setResults((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, { ...v, fresh: false }])));
  }, [messages, index]);

  // keyboard: ← and → move between cards
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft") go(index - 1);
      if (e.key === "ArrowRight") go(index + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index]);

  const answer = async (choice) => {
    const m = messages[index];
    setBusy(true);
    try {
      const d = await api("/pages/scam/check", { method: "POST", body: { id: m.id, answer: choice } });
      setResults((r) => ({ ...r, [m.id]: { ...d, fresh: true } }));
    } catch (err) {
      setError(err.bi);
    } finally {
      setBusy(false);
    }
  };

  const restart = () => {
    setResults({});
    setFinished(false);
    setDir(-1);
    setIndex(0);
  };

  return (
    <Box sx={{ minHeight: "100vh", background: "linear-gradient(160deg, #1F3A5F 0%, #2A9D8F 130%)", py: { xs: 2, sm: 4 }, px: 1.5 }}>
      <Stack spacing={2.5} sx={{ maxWidth: 560, mx: "auto" }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ color: "white" }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <GppBadIcon sx={{ fontSize: 36 }} />
            <Bi variant="h5" color="inherit" bn="প্রতারণা ধরো" en="Spot the Scam" />
          </Stack>
          {messages && (
            <Box sx={{ textAlign: "right" }}>
              <Typography sx={{ fontWeight: 800 }}>{`${bn(score)} / ${bn(answered)}`}</Typography>
              <Typography variant="caption" sx={{ opacity: 0.85 }}>{`সঠিক / correct: ${score} of ${answered}`}</Typography>
            </Box>
          )}
        </Stack>

        <Link component={RouterLink} to="/" underline="hover" sx={{ color: "rgba(255,255,255,0.85)", mt: "-8px !important" }}>
          ← হোম / Home
        </Link>

        {error && <Alert severity="error"><Bi variant="body2" bn={error.bn} en={error.en} /></Alert>}
        {!messages && !error && <Box sx={{ display: "grid", placeItems: "center", py: 8 }}><CircularProgress sx={{ color: "white" }} /></Box>}

        {messages && (
          <>
            <Dots messages={messages} results={results} index={finished ? -1 : index} onJump={go} />

            {finished ? (
              <Finish score={score} total={total} onRestart={restart} onReview={() => go(0)} />
            ) : (
              <ProblemCard key={messages[index].id} m={messages[index]} index={index} total={total}
                result={results[messages[index].id]} busy={busy} onAnswer={answer} dir={dir} />
            )}

            {!finished && (
              <Stack direction="row" spacing={1.5}>
                <Button fullWidth size="large" variant="contained" startIcon={<ArrowBackIcon />} disabled={index === 0}
                  onClick={() => go(index - 1)}
                  sx={{ bgcolor: "rgba(255,255,255,0.15)", "&:hover": { bgcolor: "rgba(255,255,255,0.25)" } }}>
                  আগের / Previous
                </Button>
                {answered === total && index === total - 1 ? (
                  <Button fullWidth size="large" variant="contained" color="warning" endIcon={<EmojiEventsIcon />} onClick={() => setFinished(true)}>
                    ফলাফল / Result
                  </Button>
                ) : (
                  <Button fullWidth size="large" variant="contained" endIcon={<ArrowForwardIcon />} disabled={index === total - 1}
                    onClick={() => go(index + 1)}
                    sx={{ bgcolor: "rgba(255,255,255,0.15)", "&:hover": { bgcolor: "rgba(255,255,255,0.25)" } }}>
                    পরের / Next
                  </Button>
                )}
              </Stack>
            )}

            {!finished && answered === total && index !== total - 1 && (
              <Button size="large" variant="contained" color="warning" endIcon={<EmojiEventsIcon />} onClick={() => setFinished(true)}>
                সব উত্তর দেওয়া হয়েছে, ফলাফল দেখো / All answered, see the result
              </Button>
            )}
          </>
        )}
      </Stack>
    </Box>
  );
}
