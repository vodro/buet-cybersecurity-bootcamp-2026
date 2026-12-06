import { useCallback, useEffect, useState } from "react";
import { Alert, Avatar, Box, Button, ButtonBase, Card, CircularProgress, Link, Stack, Tooltip, Typography } from "@mui/material";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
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
import LinkIcon from "@mui/icons-material/Link";
import LockIcon from "@mui/icons-material/Lock";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { api } from "../api";
import { Bi } from "../components/Bi";
import { fireConfetti, shake } from "../components/Feedback";

// Session 3: "Spot the Scam". No login, no points.
// The activity has rounds ("sets"): SMS messages, or web links whose real owner must be found.
// Each problem is a card. Students move with Previous / Next (or the number dots),
// choose Real or Fake, and see the answer and why. Answers stay when going back,
// and while the browser tab is open (sessionStorage).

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
const NOUN = { messages: { bn: "বার্তা", en: "message" }, links: { bn: "লিংক", en: "link" } };
const STORE = "spot-the-scam-results";
const glass = { bgcolor: "rgba(255,255,255,0.15)", "&:hover": { bgcolor: "rgba(255,255,255,0.25)" } };

function loadResults() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE) || "{}");
    return Object.fromEntries(Object.entries(saved).map(([k, v]) => [k, { ...v, fresh: false }]));
  } catch {
    return {};
  }
}

function Feedback({ result, kind }) {
  const ok = result.correct;
  const ans = LABEL[result.answer];
  const noun = NOUN[kind];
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
            {ok ? `ঠিক! এটি একটি ${ans.bn} ${noun.bn}।` : `ভুল! সঠিক উত্তর: ${ans.bn}।`}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {ok ? `Correct! This ${noun.en} is ${ans.en.toLowerCase()}.` : `Not quite! The right answer: ${ans.en}.`}
          </Typography>
        </Box>
      </Stack>
      {result.owner && (
        <Typography sx={{ mb: 0.75 }}>
          আসল মালিক / Real owner:{" "}
          <Box component="span" sx={{ fontFamily: "monospace", fontWeight: 800, fontSize: 17 }}>{result.owner}</Box>
        </Typography>
      )}
      <Typography sx={{ fontWeight: 600 }}>{result.clue.bn}</Typography>
      <Typography variant="body2" color="text.secondary">{result.clue.en}</Typography>
    </Box>
  );
}

function CardHeader({ icon: Icon, index, total }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center"
      sx={{ bgcolor: "primary.main", color: "white", px: 2.5, py: 1.5, borderBottom: "3px solid", borderColor: "secondary.main" }}>
      <Stack direction="row" spacing={1} alignItems="center">
        <Icon fontSize="small" />
        <Typography sx={{ fontWeight: 700 }}>{`সমস্যা ${bn(index + 1)} / Problem ${index + 1}`}</Typography>
      </Stack>
      <Typography variant="body2" sx={{ opacity: 0.85 }}>{`${bn(index + 1)}/${bn(total)}`}</Typography>
    </Stack>
  );
}

function Choice({ busy, onAnswer, kind }) {
  return (
    <Stack spacing={1.25}>
      {kind === "links" ? (
        <Bi variant="body2" align="center" bn="এই লিংকটা কি আসল মালিকের?" en="Does this link belong to the real owner?" />
      ) : (
        <Bi variant="body2" align="center" bn="এই বার্তাটি আসল নাকি ভুয়া?" en="Is this message real or a scam?" />
      )}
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
  );
}

const cardSx = (dir) => ({ borderRadius: 4, border: "none", boxShadow: "0 14px 40px rgba(0,0,0,0.3)", overflow: "hidden",
  animation: `${dir < 0 ? fromLeft : fromRight} 0.3s ease-out` });

function MessageCard({ m, index, total, result, busy, onAnswer, dir }) {
  const isNumber = /^\+?\d/.test(m.from);
  return (
    <Card sx={cardSx(dir)}>
      <CardHeader icon={SmsIcon} index={index} total={total} />
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 1.5 }}>
          <Avatar sx={{ bgcolor: COLORS[index % COLORS.length] }}>{isNumber ? "#" : m.from.charAt(0).toUpperCase()}</Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography sx={{ fontWeight: 700, fontFamily: isNumber ? "monospace" : undefined }}>{m.from}</Typography>
            <Typography variant="caption" color="text.secondary">{m.time}</Typography>
          </Box>
        </Stack>
        <Box sx={{ bgcolor: "#E9EDF2", borderRadius: "4px 18px 18px 18px", px: 2, py: 1.5, mb: m.note ? 1.25 : 2 }}>
          <Typography sx={{ lineHeight: 1.6, overflowWrap: "anywhere", whiteSpace: "pre-line" }}>{m.text.bn}</Typography>
          {m.text.en !== m.text.bn && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, overflowWrap: "anywhere", whiteSpace: "pre-line" }}>
              {m.text.en}
            </Typography>
          )}
        </Box>
        {m.note && (
          <Stack direction="row" spacing={1} alignItems="flex-start" sx={{ mb: 2, px: 0.5 }}>
            <InfoOutlinedIcon fontSize="small" color="primary" sx={{ mt: "2px" }} />
            <Bi variant="body2" bn={m.note.bn} en={m.note.en} />
          </Stack>
        )}
        {result ? <Feedback result={result} kind="messages" /> : <Choice busy={busy} onAnswer={onAnswer} kind="messages" />}
      </Box>
    </Card>
  );
}

// A browser address bar. After answering, the real owner (the end of the name) is highlighted.
function AddressBar({ url, result }) {
  const [, scheme = "", host = url, rest = ""] = url.match(/^(https?:\/\/)([^/?#]+)(.*)$/) || [];
  const secure = scheme === "https://";
  const owner = result?.owner && host.endsWith(result.owner) ? result.owner : null;
  const dim = result ? "text.secondary" : "text.primary";
  return (
    <Box sx={{ bgcolor: "#F1F3F4", border: "1px solid #DADCE0", borderRadius: 999, px: 2, py: 1.25,
      display: "flex", alignItems: "center", gap: 1.25 }}>
      {secure ? (
        <LockIcon fontSize="small" sx={{ color: "text.secondary", flexShrink: 0 }} />
      ) : (
        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: "error.main", flexShrink: 0 }}>
          <WarningAmberIcon fontSize="small" />
          <Typography variant="body2" sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>Not secure</Typography>
        </Stack>
      )}
      <Typography sx={{ fontFamily: '"Roboto Mono", "Courier New", monospace', fontSize: { xs: 15, sm: 18 }, overflowWrap: "anywhere" }}>
        <Box component="span" sx={{ color: "text.secondary" }}>{scheme}</Box>
        {owner ? (
          <>
            <Box component="span" sx={{ color: dim }}>{host.slice(0, host.length - owner.length)}</Box>
            <Box component="span" sx={{ fontWeight: 800, color: "white", borderRadius: 1, px: 0.5, whiteSpace: "nowrap",
              bgcolor: result.answer === "real" ? "success.main" : "error.main" }}>{owner}</Box>
          </>
        ) : (
          <Box component="span" sx={{ color: dim, fontWeight: 700 }}>{host}</Box>
        )}
        <Box component="span" sx={{ color: "text.secondary" }}>{rest}</Box>
      </Typography>
    </Box>
  );
}

function LinkCard({ item, index, total, result, busy, onAnswer, dir }) {
  return (
    <Card sx={cardSx(dir)}>
      <CardHeader icon={LinkIcon} index={index} total={total} />
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Bi variant="body2" sx={{ mb: 1.5 }} bn="কেউ তোমাকে এই লিংকটা পাঠিয়েছে। ক্লিক করার আগে দেখো:"
          en="Someone sent you this link. Look before you click:" />
        <AddressBar url={item.url} result={result} />
        <Box sx={{ mt: 2.5 }}>
          {result ? <Feedback result={result} kind="links" /> : <Choice busy={busy} onAnswer={onAnswer} kind="links" />}
        </Box>
      </Box>
    </Card>
  );
}

function Dots({ items, results, index, onJump }) {
  return (
    <Stack direction="row" spacing={1} justifyContent="center" useFlexGap flexWrap="wrap">
      {items.map((m, i) => {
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

function RoundPicker({ sets, current, results, onPick }) {
  if (sets.length < 2) return null;
  return (
    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
      {sets.map((s) => {
        const done = s.items.filter((it) => results[it.id]).length;
        const active = s.id === current;
        return (
          <ButtonBase key={s.id} onClick={() => onPick(s.id)}
            sx={{ flex: "1 1 150px", borderRadius: 2, px: 1.5, py: 1, textAlign: "left", justifyContent: "flex-start",
              bgcolor: active ? "white" : "rgba(255,255,255,0.12)", color: active ? "primary.main" : "white",
              border: "2px solid", borderColor: active ? "#F2B705" : "transparent",
              "&:hover": { bgcolor: active ? "white" : "rgba(255,255,255,0.22)" } }}>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: 15, lineHeight: 1.3 }}>{s.title?.bn || s.id}</Typography>
              <Typography sx={{ fontSize: 12, opacity: 0.8 }}>
                {s.title?.en ? `${s.title.en} · ` : ""}{`${done}/${s.items.length}`}
              </Typography>
            </Box>
          </ButtonBase>
        );
      })}
    </Stack>
  );
}

function Finish({ score, total, title, nextSet, onRestart, onReview, onNext }) {
  const great = score >= total - 1;
  const good = score >= Math.ceil(total / 2);
  useEffect(() => {
    if (good) fireConfetti();
  }, [good]);
  const head = great
    ? { bn: "অসাধারণ! তুমি একজন প্রতারণা-শিকারি!", en: "Amazing! You are a scam hunter!" }
    : good
      ? { bn: "ভালো হয়েছে! আরেকটু অনুশীলন করো।", en: "Good job! A little more practice." }
      : { bn: "চিন্তা নেই, আবার চেষ্টা করো!", en: "No worries, try again!" };
  return (
    <Card sx={{ borderRadius: 4, border: "none", boxShadow: "0 14px 40px rgba(0,0,0,0.3)", animation: `${fromRight} 0.3s ease-out` }}>
      <Stack spacing={2.5} alignItems="center" textAlign="center" sx={{ p: 3 }}>
        {title && <Typography variant="overline" color="text.secondary">{title.bn} / {title.en}</Typography>}
        <Box sx={{ width: 120, height: 120, borderRadius: "50%", bgcolor: great ? "success.main" : good ? "secondary.main" : "warning.main",
          color: "white", display: "grid", placeItems: "center", animation: `${pop} 0.7s ease-out`, boxShadow: "0 8px 24px rgba(0,0,0,0.2)" }}>
          <Box>
            <Typography sx={{ fontSize: 40, fontWeight: 900, lineHeight: 1 }}>{bn(score)}/{bn(total)}</Typography>
            <Typography sx={{ fontSize: 13, opacity: 0.9 }}>{score}/{total}</Typography>
          </Box>
        </Box>
        <Bi variant="h6" bn={head.bn} en={head.en} />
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
          <Button variant={nextSet ? "outlined" : "contained"} color="secondary" startIcon={<ReplayIcon />} onClick={onRestart}
            sx={{ whiteSpace: "nowrap" }}>আবার খেলো / Play again</Button>
          {nextSet && (
            <Button variant="contained" color="secondary" endIcon={<ArrowForwardIcon />} onClick={onNext} sx={{ whiteSpace: "nowrap" }}>
              পরের রাউন্ড / Next round
            </Button>
          )}
        </Stack>
      </Stack>
    </Card>
  );
}

export default function SpotTheScam() {
  const [sets, setSets] = useState(null);
  const [error, setError] = useState(null);
  const [params, setParams] = useSearchParams();
  const [pos, setPos] = useState({}); // set id -> card index
  const [finished, setFinished] = useState({}); // set id -> true
  const [dir, setDir] = useState(1);
  const [results, setResults] = useState(loadResults); // item id -> { correct, answer, clue, owner, fresh }
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = "Spot the Scam";
    api("/pages/scam").then((d) => setSets(d.sets.filter((s) => s.items.length))).catch((err) => setError(err.bi));
    return () => { document.title = "HEAT CTF"; };
  }, []);

  useEffect(() => {
    sessionStorage.setItem(STORE, JSON.stringify(results));
  }, [results]);

  const set = sets ? sets.find((s) => s.id === params.get("set")) || sets[0] : null;
  const setIndex = set ? sets.indexOf(set) : -1;
  const nextSet = set ? sets[setIndex + 1] : null;
  const items = set?.items || [];
  const index = set ? Math.min(pos[set.id] || 0, items.length - 1) : 0;
  const isDone = set ? !!finished[set.id] : false;
  const total = items.length;
  const answered = items.filter((m) => results[m.id]).length;
  const score = items.filter((m) => results[m.id]?.correct).length;

  // old answers are shown calmly, without replaying the animation
  const calm = () => setResults((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, { ...v, fresh: false }])));

  const go = useCallback((i) => {
    if (!set || i < 0 || i >= set.items.length) return;
    setDir(i < index ? -1 : 1);
    setPos((p) => ({ ...p, [set.id]: i }));
    setFinished((f) => ({ ...f, [set.id]: false }));
    calm();
  }, [set, index]);

  const pickSet = (id) => {
    setDir(1);
    calm();
    setParams(id === sets[0].id ? {} : { set: id }, { replace: true });
  };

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
    const m = items[index];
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
    const ids = new Set(items.map((m) => m.id));
    setResults((r) => Object.fromEntries(Object.entries(r).filter(([k]) => !ids.has(k))));
    setFinished((f) => ({ ...f, [set.id]: false }));
    setPos((p) => ({ ...p, [set.id]: 0 }));
    setDir(-1);
  };

  const ProblemCard = set?.kind === "links" ? LinkCard : MessageCard;
  const current = items[index];

  return (
    <Box sx={{ minHeight: "100vh", background: "linear-gradient(160deg, #1F3A5F 0%, #2A9D8F 130%)", py: { xs: 2, sm: 4 }, px: 1.5 }}>
      <Stack spacing={2.5} sx={{ maxWidth: 600, mx: "auto" }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ color: "white" }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <GppBadIcon sx={{ fontSize: 36 }} />
            <Bi variant="h5" color="inherit" bn="প্রতারণা ধরো" en="Spot the Scam" />
          </Stack>
          {set && (
            <Box sx={{ textAlign: "right" }}>
              <Typography sx={{ fontWeight: 800 }}>{`${bn(score)} / ${bn(answered)}`}</Typography>
              <Typography variant="caption" sx={{ opacity: 0.85 }}>{`সঠিক / correct: ${score} of ${answered}`}</Typography>
            </Box>
          )}
        </Stack>

        <Link component={RouterLink} to="/" underline="hover" sx={{ color: "rgba(255,255,255,0.85)", mt: "-8px !important" }}>
          ← হোম / Home
        </Link>

        {error && <Alert severity="error" onClose={() => setError(null)}><Bi variant="body2" bn={error.bn} en={error.en} /></Alert>}
        {!sets && !error && <Box sx={{ display: "grid", placeItems: "center", py: 8 }}><CircularProgress sx={{ color: "white" }} /></Box>}

        {set && current && (
          <>
            <RoundPicker sets={sets} current={set.id} results={results} onPick={pickSet} />
            {set.subtitle && <Bi variant="body1" color="white" align="center" bn={set.subtitle.bn} en={set.subtitle.en} />}

            <Dots items={items} results={results} index={isDone ? -1 : index} onJump={go} />

            {isDone ? (
              <Finish score={score} total={total} title={sets.length > 1 ? set.title : null} nextSet={nextSet}
                onRestart={restart} onReview={() => go(0)} onNext={() => pickSet(nextSet.id)} />
            ) : (
              <ProblemCard key={`${set.id}-${current.id}`} m={current} item={current} index={index} total={total}
                result={results[current.id]} busy={busy} onAnswer={answer} dir={dir} />
            )}

            {!isDone && (
              <Stack direction="row" spacing={1.5}>
                <Button fullWidth size="large" variant="contained" startIcon={<ArrowBackIcon />} disabled={index === 0}
                  onClick={() => go(index - 1)} sx={glass}>
                  আগের / Previous
                </Button>
                {answered === total && index === total - 1 ? (
                  <Button fullWidth size="large" variant="contained" color="warning" endIcon={<EmojiEventsIcon />}
                    onClick={() => setFinished((f) => ({ ...f, [set.id]: true }))}>
                    ফলাফল / Result
                  </Button>
                ) : (
                  <Button fullWidth size="large" variant="contained" endIcon={<ArrowForwardIcon />} disabled={index === total - 1}
                    onClick={() => go(index + 1)} sx={glass}>
                    পরের / Next
                  </Button>
                )}
              </Stack>
            )}

            {!isDone && answered === total && index !== total - 1 && (
              <Button size="large" variant="contained" color="warning" endIcon={<EmojiEventsIcon />}
                onClick={() => setFinished((f) => ({ ...f, [set.id]: true }))}>
                সব উত্তর দেওয়া হয়েছে, ফলাফল দেখো / All answered, see the result
              </Button>
            )}
          </>
        )}
      </Stack>
    </Box>
  );
}
