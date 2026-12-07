import { useCallback, useEffect, useState } from "react";
import {
  Alert, Box, Button, Card, CardActionArea, CardContent, Chip, CircularProgress, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, Grid2 as Grid, Stack, TextField, Typography,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ReplayIcon from "@mui/icons-material/Replay";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import { api } from "../api";
import { Bi, bt } from "../components/Bi";
import RichText from "../components/RichText";
import { FailBadge, SuccessBurst, fireConfetti, shakeSx } from "../components/Feedback";

// Bonus challenges have 0 points: just for fun, not on the scoreboard.
const pointsLabel = (c) => (c.points > 0 ? `${c.points} পয়েন্ট / points` : "বোনাস, পয়েন্ট নেই / Bonus, no points");

function ChallengeCard({ c, onOpen }) {
  return (
    <Card sx={{ height: "100%", borderColor: c.solved ? "success.main" : undefined, bgcolor: c.solved ? "#EAF6EC" : "background.paper" }}>
      <CardActionArea onClick={() => onOpen(c)} sx={{ height: "100%", alignItems: "stretch" }}>
        <CardContent sx={{ height: "100%", display: "flex", flexDirection: "column", gap: 1.5 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Box sx={{ width: 36, height: 36, borderRadius: "50%", display: "grid", placeItems: "center",
              bgcolor: c.solved ? "success.main" : "primary.main", color: "white", fontWeight: 700 }}>
              {c.solved ? <CheckCircleIcon fontSize="small" /> : c.number}
            </Box>
            <Chip size="small" color={c.points > 0 ? "secondary" : "default"} label={pointsLabel(c)} />
          </Stack>
          <Bi variant="h6" bn={c.title.bn} en={c.title.en} />
          <Box sx={{ flexGrow: 1 }} />
          <Typography variant="caption" color="text.secondary">
            {c.solved ? "সমাধান করা হয়েছে / Solved" : `${c.solves} টি গ্রুপ সমাধান করেছে / ${c.solves} groups solved`}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

// Shown only after the admin opens the solutions (the server sends c.solution only then).
function SolutionBox({ solution }) {
  const [show, setShow] = useState(false);
  if (!show) {
    return (
      <Button variant="outlined" color="warning" startIcon={<LightbulbIcon />} onClick={() => setShow(true)} sx={{ alignSelf: "flex-start" }}>
        {bt("সমাধান দেখো", "See the solution")}
      </Button>
    );
  }
  return (
    <Box sx={{ border: "2px solid", borderColor: "warning.main", bgcolor: "#FFF8E6", borderRadius: 2, p: 2 }}>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
        <LightbulbIcon color="warning" />
        <Bi variant="subtitle1" bn="সমাধান" en="Solution" />
      </Stack>
      {solution.bn && <RichText text={solution.bn} />}
      {solution.en && <Box sx={{ mt: 1 }}><RichText text={solution.en} variant="body2" color="text.secondary" /></Box>}
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.5 }} useFlexGap flexWrap="wrap">
        <Typography sx={{ fontWeight: 700 }}>ফ্ল্যাগ / Flag:</Typography>
        <Box component="code" sx={{ fontFamily: '"Roboto Mono", "Courier New", monospace', fontWeight: 800, fontSize: 18,
          bgcolor: "white", border: "1px solid", borderColor: "warning.main", borderRadius: 1, px: 1, py: 0.25, wordBreak: "break-all" }}>
          {solution.flag}
        </Box>
      </Stack>
    </Box>
  );
}

function ChallengeDialog({ c, onClose, onSolved, solutionsOpen }) {
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState(null); // server/network problems: { bn, en }
  const [busy, setBusy] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(c.attempts_left);
  const [solvedNow, setSolvedNow] = useState(false); // solved in this window → celebrate
  const [fails, setFails] = useState(0); // wrong answers in this window → shake
  const [showFail, setShowFail] = useState(false);
  const [practice, setPractice] = useState(false); // trying a solved challenge again, no points
  const [practiceWon, setPracticeWon] = useState(false);

  const solved = c.solved || solvedNow;
  // Once the solutions are open every answer is practice, so attempts no longer run out.
  const locked = !solutionsOpen && !solved && attemptsLeft === 0;
  const showForm = (!solved && !practiceWon) || (practice && !practiceWon);

  const tryAgain = () => {
    setPractice(true);
    setPracticeWon(false);
    setAnswer("");
    setShowFail(false);
    setError(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const d = await api(`/challenges/${c.id}/submit`, { method: "POST", body: { answer } });
      if (d.attempts_left !== undefined && d.attempts_left !== null) setAttemptsLeft(d.attempts_left);
      if (d.practice) {
        if (d.correct) {
          setPracticeWon(true);
          setShowFail(false);
          fireConfetti();
        } else {
          setFails((n) => n + 1);
          setShowFail(true);
        }
      } else if (d.correct) {
        setSolvedNow(true);
        setShowFail(false);
        if (!d.already) fireConfetti();
        onSolved();
      } else {
        setFails((n) => n + 1);
        setShowFail(true);
      }
    } catch (err) {
      setError(err.bi);
      if (err.status === 403) setAttemptsLeft(0);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ bgcolor: "primary.main", color: "white" }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
          <Bi variant="h6" color="inherit" bn={`${c.number}. ${c.title.bn}`} en={c.title.en} />
          <Chip color={c.points > 0 ? "secondary" : "default"} label={pointsLabel(c)} sx={{ bgcolor: c.points > 0 ? undefined : "white" }} />
        </Stack>
      </DialogTitle>
      <DialogContent sx={{ pt: "24px !important" }}>
        <Stack spacing={2}>
          <Box>
            <Typography variant="overline" color="secondary">বাংলা</Typography>
            <RichText text={c.description.bn} />
          </Box>
          <Divider />
          <Box>
            <Typography variant="overline" color="secondary">English</Typography>
            <RichText text={c.description.en} color="text.secondary" />
          </Box>

          {c.max_attempts != null && !solved && !solutionsOpen && (
            <Alert severity="info" variant="outlined">
              <Bi variant="body2" bn={`বাকি চেষ্টা: ${attemptsLeft}`} en={`Attempts left: ${attemptsLeft}`} />
            </Alert>
          )}

          {error && (
            <Alert severity="error">
              <Bi variant="body2" bn={error.bn} en={error.en} />
            </Alert>
          )}

          {!showForm ? (
            <Stack alignItems="center" spacing={1}>
              <SuccessBurst key={practiceWon ? "practice" : "solved"} points={c.points}
                fresh={practiceWon || solvedNow} practice={practiceWon} />
              <Button variant="outlined" color="secondary" startIcon={<ReplayIcon />} onClick={tryAgain}>
                {bt("আবার চেষ্টা করো (পয়েন্ট ছাড়া)", "Try again (no points)")}
              </Button>
            </Stack>
          ) : (
            <>
              {(practice || (solutionsOpen && !solved)) && (
                <Alert severity="info" icon={<ReplayIcon />}>
                  {solved ? (
                    <Bi variant="body2" bn="অনুশীলন: তোমরা এটি আগেই সমাধান করেছ, তাই এবার কোনো নতুন পয়েন্ট নেই।"
                      en="Practice: you already solved this one, so there are no new points this time." />
                  ) : (
                    <Bi variant="body2" bn="অনুশীলন: সমাধান এখন খোলা, তাই উত্তর দিলে পয়েন্ট যোগ হবে না।"
                      en="Practice: the solutions are open now, so answers give no points." />
                  )}
                </Alert>
              )}
              {showFail && <FailBadge attempt={fails} noAttemptsLeft={locked} />}
              <Stack key={fails} direction={{ xs: "column", sm: "row" }} spacing={1.5} component="form" onSubmit={submit}
                sx={shakeSx(fails)}>
                <TextField
                  label={bt("ফ্ল্যাগ", "Flag")}
                  placeholder="HEAT{...}"
                  value={answer}
                  onChange={(e) => {
                    setAnswer(e.target.value);
                    setShowFail(false);
                  }}
                  error={showFail}
                  disabled={locked}
                  fullWidth
                  autoFocus
                  inputProps={{ style: { fontFamily: '"Courier New", monospace', fontWeight: 700 } }}
                />
                <Button type="submit" variant="contained" color="secondary" disabled={busy || locked || !answer.trim()} sx={{ minWidth: 160 }}>
                  {bt("জমা দাও", "Submit")}
                </Button>
              </Stack>
            </>
          )}

          {c.solution && <SolutionBox solution={c.solution} />}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{bt("বন্ধ করো", "Close")}</Button>
      </DialogActions>
    </Dialog>
  );
}

export default function Challenges() {
  const [challenges, setChallenges] = useState(null);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(null);

  const load = useCallback(() => {
    api("/challenges")
      .then((d) => {
        setChallenges(d.challenges);
        setSolutionsOpen(!!d.solutions_open);
      })
      .catch((err) => setError(err.bi));
  }, []);
  useEffect(load, [load]);

  if (error) return <Alert severity="error"><Bi variant="body2" bn={error.bn} en={error.en} /></Alert>;
  if (!challenges) return <Box sx={{ display: "grid", placeItems: "center", py: 8 }}><CircularProgress /></Box>;

  const solved = challenges.filter((c) => c.solved && c.points > 0);
  const points = solved.reduce((s, c) => s + c.points, 0);

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "flex-end" }} spacing={2}>
        <Bi variant="h4" bn="চ্যালেঞ্জসমূহ" en="Challenges" />
        <Stack direction="row" spacing={1}>
          <Chip color="primary" label={`সমাধান / Solved: ${solved.length} / ${challenges.filter((c) => c.points > 0).length}`} />
          <Chip color="secondary" label={`পয়েন্ট / Points: ${points}`} />
        </Stack>
      </Stack>

      {solutionsOpen && (
        <Alert severity="warning" icon={<LockOpenIcon />}>
          <Bi
            variant="body2"
            bn="প্রতিযোগিতা শেষ! এখন প্রতিটি চ্যালেঞ্জে “সমাধান দেখো” বোতাম আছে। এখন উত্তর দিলে পয়েন্ট যোগ হবে না।"
            en="The contest is over! Every challenge now has a “See the solution” button. Answers now give no points."
          />
        </Alert>
      )}

      <Alert severity="info" variant="outlined">
        <Bi
          variant="body2"
          bn="প্রতিটি উত্তর HEAT{উত্তর} এভাবে লেখো। ছোট-বড় হাতের অক্ষরে সমস্যা নেই। একাধিক শব্দ হলে _ (আন্ডারস্কোর) দিয়ে জোড়া দাও।"
          en="Write every answer as HEAT{answer}. Small or capital letters are both fine. Join several words with _ (underscore)."
        />
      </Alert>

      <Grid container spacing={2}>
        {challenges.map((c) => (
          <Grid key={c.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
            <ChallengeCard c={c} onOpen={setOpen} />
          </Grid>
        ))}
      </Grid>

      {open && (
        <ChallengeDialog
          key={open.id}
          c={open}
          solutionsOpen={solutionsOpen}
          onClose={() => {
            setOpen(null);
            load();
          }}
          onSolved={load}
        />
      )}
    </Stack>
  );
}
