import { useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Chip, Container, LinearProgress, Link, Stack, TextField, Typography,
} from "@mui/material";
import { keyframes } from "@emotion/react";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SearchIcon from "@mui/icons-material/Search";
import { Link as RouterLink } from "react-router-dom";
import { api } from "../api";
import { Bi, bt } from "../components/Bi";

const pop = keyframes`
  0% { transform: scale(0.85); opacity: 0; }
  70% { transform: scale(1.04); opacity: 1; }
  100% { transform: scale(1); }
`;

// Challenge 3: type a website name, the "phonebook" answers with its IP address.
export default function DnsPhonebook() {
  const [name, setName] = useState("");
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState(null); // { found, name, ip }
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);

  const lookup = async (e) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setSearching(true);
    try {
      const [d] = await Promise.all([
        api(`/pages/dns?name=${encodeURIComponent(name)}`),
        new Promise((r) => setTimeout(r, 900)), // let students see the "searching" step
      ]);
      setResult(d);
      setHistory((h) => [d, ...h.filter((x) => x.name !== d.name)].slice(0, 5));
    } catch (err) {
      setError(err.bi);
    } finally {
      setSearching(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: { xs: 3, sm: 6 } }}>
      <Container maxWidth="sm">
        <Card sx={{ borderRadius: 4, overflow: "hidden" }}>
          <Box sx={{ bgcolor: "primary.main", color: "white", p: 3, borderBottom: "4px solid", borderColor: "secondary.main" }}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box sx={{ width: 52, height: 52, borderRadius: 2, bgcolor: "secondary.main", display: "grid", placeItems: "center" }}>
                <MenuBookIcon />
              </Box>
              <Bi variant="h5" color="inherit" bn="ডিএনএস ফোনবুক" en="DNS Phonebook" />
            </Stack>
          </Box>
          <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
            <Stack spacing={3}>
              <Bi variant="body1"
                bn="মানুষ ওয়েবসাইটের নাম মনে রাখে, কিন্তু কম্পিউটার চেনে সংখ্যা দিয়ে, যাকে বলে আইপি অ্যাড্রেস। ওয়েবসাইটের নাম লেখো, ফোনবুক তার আইপি অ্যাড্রেস বলে দেবে।"
                en="People remember website names, but computers find each other by numbers called IP addresses. Type a website name and the phonebook tells you its IP address." />

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} component="form" onSubmit={lookup}>
                <TextField
                  label={bt("ওয়েবসাইটের নাম", "Website name")}
                  placeholder="www.example.com"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                  fullWidth
                  inputProps={{ style: { fontFamily: '"Courier New", monospace', fontWeight: 700 }, autoCapitalize: "none", spellCheck: false }}
                />
                <Button type="submit" variant="contained" color="secondary" startIcon={<SearchIcon />} disabled={searching || !name.trim()} sx={{ minWidth: 170, whiteSpace: "nowrap" }}>
                  {bt("খোঁজো", "Look up")}
                </Button>
              </Stack>

              {searching && (
                <Box>
                  <LinearProgress color="secondary" sx={{ borderRadius: 1, mb: 1 }} />
                  <Bi variant="body2" bn="ফোনবুকে খোঁজা হচ্ছে…" en="Searching the phonebook…" />
                </Box>
              )}

              {error && <Alert severity="error"><Bi variant="body2" bn={error.bn} en={error.en} /></Alert>}

              {result && result.found && (
                <Box sx={{ border: "2px solid", borderColor: "success.main", bgcolor: "#EAF6EC", borderRadius: 3, p: 3, textAlign: "center", animation: `${pop} 0.5s ease-out` }}>
                  <Bi variant="body2" bn="পাওয়া গেছে!" en="Found it!" sx={{ mb: 1.5 }} />
                  <Stack spacing={0.5} alignItems="center">
                    <Typography sx={{ fontFamily: '"Courier New", monospace', fontWeight: 700, fontSize: 18, overflowWrap: "anywhere" }}>{result.name}</Typography>
                    <ArrowForwardIcon color="success" sx={{ transform: "rotate(90deg)" }} />
                    <Typography sx={{ fontFamily: '"Courier New", monospace', fontWeight: 800, fontSize: 30, color: "success.dark" }}>{result.ip}</Typography>
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5 }}>
                    আইপি অ্যাড্রেস / IP address
                  </Typography>
                </Box>
              )}

              {result && !result.found && (
                <Alert severity="warning">
                  <Bi variant="body2" bn={`"${result.name}" নামটি ফোনবুকে নেই। বানান ঠিক আছে কিনা দেখো।`}
                    en={`"${result.name}" is not in the phonebook. Check the spelling.`} />
                </Alert>
              )}

              {history.length > 0 && (
                <Box>
                  <Typography variant="overline" color="secondary">তোমার খোঁজা নাম / Your lookups</Typography>
                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    {history.map((h) => (
                      <Chip key={h.name} variant="outlined" color={h.found ? "success" : "default"}
                        label={h.found ? `${h.name} → ${h.ip}` : `${h.name} → ?`} sx={{ fontFamily: "monospace" }} />
                    ))}
                  </Stack>
                </Box>
              )}

              <Link component={RouterLink} to="/" underline="hover" sx={{ alignSelf: "flex-start" }}>
                ← চ্যালেঞ্জে ফিরে যাও / Back to challenges
              </Link>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
