import { useEffect, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, IconButton,
  Stack, TextField, Tooltip, Typography,
} from "@mui/material";
import { keyframes } from "@emotion/react";
import CardGiftcardIcon from "@mui/icons-material/CardGiftcard";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ReportIcon from "@mui/icons-material/Report";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import FlagIcon from "@mui/icons-material/Flag";
import { api } from "../api";
import { fireConfetti, shake } from "../components/Feedback";

// Challenge 8: a FAKE prize page for practice. Made-up brand "TakaPay".
// Nothing typed into the form ever leaves the browser.

const PURPLE = "#5B2A86";
const GOLD = "#F2B705";

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.06); }
`;

function Countdown() {
  const [left, setLeft] = useState(10 * 60);
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 10 * 60)), 1000);
    return () => clearInterval(t);
  }, []);
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  return (
    <Box sx={{ display: "inline-block", bgcolor: "#D32F2F", color: "white", px: 2, py: 0.75, borderRadius: 2, fontWeight: 800,
      fontFamily: "monospace", fontSize: 22, animation: `${pulse} 1s ease-in-out infinite` }}>
      {mm}:{ss}
    </Box>
  );
}

function ScammedScreen({ host, onBack }) {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#B71C1C", color: "white", display: "grid", placeItems: "center", p: 2 }}>
      <Card sx={{ maxWidth: 620, width: "100%", borderRadius: 4, animation: `${shake} 0.6s ease-in-out` }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={2.5} alignItems="center" textAlign="center">
            <WarningAmberIcon sx={{ fontSize: 80, color: "#D32F2F" }} />
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: "#B71C1C" }}>তুমি প্রতারিত হয়েছ!</Typography>
              <Typography variant="h6" color="text.secondary">You've been scammed!</Typography>
            </Box>
            <Alert severity="success" sx={{ width: "100%", textAlign: "left" }}>
              চিন্তা নেই, এটি একটি প্রশিক্ষণ পেজ। তুমি যা লিখেছ তা কোথাও পাঠানো বা সংরক্ষণ করা হয়নি।
              <br />Don't worry, this is a training page. Nothing you typed was sent or saved.
            </Alert>
            <Box sx={{ textAlign: "left", width: "100%" }}>
              <Typography sx={{ fontWeight: 700, mb: 1 }}>কীভাবে বুঝতে পারতে? / How could you have known?</Typography>
              <Box component="ol" sx={{ m: 0, pl: 3, lineHeight: 1.7 }}>
                <li>
                  অ্যাড্রেস বারে <b style={{ fontFamily: "monospace" }}>{host}</b> লেখা, <b>takapay.com</b> নয়।
                  <br /><Typography component="span" variant="body2" color="text.secondary">The address bar shows <b>{host}</b>, not takapay.com.</Typography>
                </li>
                <li>
                  কোনো আসল কোম্পানি লিংকের মাধ্যমে তোমার পিন চায় না।
                  <br /><Typography component="span" variant="body2" color="text.secondary">No real company asks for your PIN through a link.</Typography>
                </li>
                <li>
                  "১০ মিনিটের মধ্যে" আর "তুমি জিতেছ" হলো তাড়াহুড়া ও লোভের কৌশল।
                  <br /><Typography component="span" variant="body2" color="text.secondary">"Within 10 minutes" and "you won" are the urgency and greed tricks.</Typography>
                </li>
              </Box>
            </Box>
            <Button variant="contained" color="primary" size="large" onClick={onBack}>
              আবার ভালো করে দেখো / Look again
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}

function ReportDialog({ open, onClose }) {
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const d = await api("/pages/takapay/report", { method: "POST", body: { answer } });
      setResult(d);
      if (d.correct) fireConfetti();
    } catch (err) {
      setResult({ correct: false, message: err.bi });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ bgcolor: "#1F3A5F", color: "white" }}>
        <Typography sx={{ fontWeight: 700 }}>এই পেজ রিপোর্ট করো</Typography>
        <Typography variant="body2" sx={{ opacity: 0.85 }}>Report this page</Typography>
      </DialogTitle>
      <DialogContent sx={{ pt: "20px !important" }}>
        {result?.correct ? (
          <Stack spacing={2} alignItems="center" textAlign="center">
            <FlagIcon sx={{ fontSize: 56, color: "#2A9D8F" }} />
            <Box>
              <Typography sx={{ fontWeight: 700 }}>{result.message.bn}</Typography>
              <Typography variant="body2" color="text.secondary">{result.message.en}</Typography>
            </Box>
            <Stack direction="row" alignItems="center" spacing={1}
              sx={{ border: "2px dashed #2A9D8F", borderRadius: 2, px: 2, py: 1, bgcolor: "#E3F6F1" }}>
              <Typography sx={{ fontFamily: '"Courier New", monospace', fontWeight: 800, fontSize: 20 }}>{result.flag}</Typography>
              <Tooltip title={copied ? "কপি হয়েছে / Copied" : "কপি করো / Copy"}>
                <IconButton size="small" onClick={() => { navigator.clipboard?.writeText(result.flag); setCopied(true); }}>
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
            <Typography variant="body2">
              এই ফ্ল্যাগটি চ্যালেঞ্জ ৮-এ জমা দাও। / Submit this flag in challenge 8.
            </Typography>
          </Stack>
        ) : (
          <Stack spacing={2} component="form" onSubmit={submit} id="report-form">
            <Box>
              <Typography sx={{ fontWeight: 600 }}>
                ব্রাউজারের ওপরের অ্যাড্রেস বারে takapay.com এর বদলে আসলে কী লেখা আছে?
              </Typography>
              <Typography variant="body2" color="text.secondary">
                What does the address bar at the top of the browser really show instead of takapay.com?
              </Typography>
            </Box>
            {result && !result.correct && (
              <Alert severity="warning">
                {result.message.bn}
                <br />{result.message.en}
              </Alert>
            )}
            <TextField label="অ্যাড্রেস বারে লেখা / Shown in the address bar" value={answer}
              onChange={(e) => setAnswer(e.target.value)} autoFocus fullWidth
              inputProps={{ style: { fontFamily: '"Courier New", monospace', fontWeight: 700 }, autoCapitalize: "none", spellCheck: false }} />
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>বন্ধ করো / Close</Button>
        {!result?.correct && (
          <Button type="submit" form="report-form" variant="contained" color="secondary" disabled={busy || !answer.trim()}>
            জমা দাও / Submit
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

export default function TakaPay() {
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [scammed, setScammed] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const host = window.location.host;

  useEffect(() => {
    document.title = "TakaPay Prize Center";
    return () => { document.title = "HEAT CTF"; };
  }, []);

  // The form is never sent anywhere: claiming just shows the lesson.
  const claim = (e) => {
    e.preventDefault();
    setPhone("");
    setPin("");
    setScammed(true);
  };

  if (scammed) return <ScammedScreen host={host} onBack={() => setScammed(false)} />;

  return (
    <Box sx={{ minHeight: "100vh", background: `linear-gradient(160deg, ${PURPLE} 0%, #8E44AD 60%, #C0392B 130%)`, pb: 4 }}>
      <Box sx={{ bgcolor: "rgba(0,0,0,0.25)", color: "white", px: 3, py: 1.5 }}>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ maxWidth: 720, mx: "auto" }}>
          <Box sx={{ width: 38, height: 38, borderRadius: "50%", bgcolor: GOLD, color: PURPLE, display: "grid", placeItems: "center", fontWeight: 900, fontSize: 20 }}>T</Box>
          <Typography sx={{ fontWeight: 800, fontSize: 22, letterSpacing: 0.5 }}>TakaPay</Typography>
          <Typography sx={{ opacity: 0.8, fontSize: 13 }}>Official Prize Center</Typography>
        </Stack>
      </Box>

      <Box sx={{ maxWidth: 720, mx: "auto", px: 2, pt: 4 }}>
        <Card sx={{ borderRadius: 4, border: "none", boxShadow: "0 12px 40px rgba(0,0,0,0.3)" }}>
          <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
            <Stack spacing={3} alignItems="center" textAlign="center">
              <CardGiftcardIcon sx={{ fontSize: 72, color: GOLD, animation: `${pulse} 1.2s ease-in-out infinite` }} />
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 900, color: PURPLE }}>অভিনন্দন! আপনি ৫,০০০ টাকা জিতেছেন!</Typography>
                <Typography variant="h6" color="text.secondary">Congratulations! You have won 5,000 Tk!</Typography>
              </Box>
              <Box>
                <Typography variant="body2" sx={{ mb: 1 }}>অফারটি শেষ হবে / Offer ends in</Typography>
                <Countdown />
              </Box>
              <Typography>
                পুরস্কার নিতে আপনার TakaPay নম্বর ও পিন দিন।
                <br /><Typography component="span" variant="body2" color="text.secondary">Enter your TakaPay number and PIN to claim your prize.</Typography>
              </Typography>
              <Stack spacing={2} component="form" onSubmit={claim} sx={{ width: "100%", maxWidth: 420 }} autoComplete="off">
                <TextField label="TakaPay নম্বর / TakaPay number" placeholder="01XXXXXXXXX" value={phone}
                  onChange={(e) => setPhone(e.target.value)} inputProps={{ inputMode: "numeric", maxLength: 11, autoComplete: "off" }} fullWidth />
                <TextField label="পিন / PIN" type="password" value={pin}
                  onChange={(e) => setPin(e.target.value)} inputProps={{ inputMode: "numeric", maxLength: 5, autoComplete: "new-password" }} fullWidth />
                <Button type="submit" size="large" variant="contained" disabled={!pin}
                  sx={{ bgcolor: GOLD, color: PURPLE, fontWeight: 900, fontSize: 18, "&:hover": { bgcolor: "#FFC928" } }}>
                  পুরস্কার নিন / Claim prize
                </Button>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        <Stack spacing={1} alignItems="center" sx={{ mt: 3, color: "white", textAlign: "center" }}>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>এই পেজটি সন্দেহজনক মনে হচ্ছে? / Does this page look suspicious?</Typography>
          <Button variant="outlined" startIcon={<ReportIcon />} onClick={() => setReportOpen(true)}
            sx={{ color: "white", borderColor: "rgba(255,255,255,0.6)", "&:hover": { borderColor: "white", bgcolor: "rgba(255,255,255,0.08)" } }}>
            এই পেজ রিপোর্ট করো / Report this page
          </Button>
          <Typography variant="caption" sx={{ opacity: 0.7, pt: 1 }}>
            BUET HEAT প্রশিক্ষণ পেজ, আসল নয়। কিছুই সংরক্ষণ করা হয় না। / BUET HEAT training page, not real. Nothing is saved.
          </Typography>
        </Stack>
      </Box>

      <ReportDialog open={reportOpen} onClose={() => setReportOpen(false)} />
    </Box>
  );
}
