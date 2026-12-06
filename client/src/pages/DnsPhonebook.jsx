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

// Looks like the output of the real `nslookup` command.
function NslookupOutput({ result }) {
  const lines = [`> nslookup ${result.name}`, `Server:   ${result.server || "DNS"}`, ""];
  if (result.found) {
    lines.push("Non-authoritative answer:");
    result.ips.forEach((ip) => lines.push(`Name:     ${result.name}`, `Address:  ${ip}`));
  } else {
    lines.push(`** server can't find ${result.name}: NXDOMAIN`);
  }
  return (
    <Box>
      <Typography variant="overline" color="secondary">nslookup</Typography>
      <Box component="pre" sx={{ m: 0, p: 2, bgcolor: "#0F1E2E", color: "#7CF2C4", borderRadius: 2, fontSize: 14,
        fontFamily: '"Courier New", monospace', overflowX: "auto", animation: `${pop} 0.4s ease-out` }}>
        {lines.join("\n")}
      </Box>
    </Box>
  );
}

// Challenge 3: type a website name, the "phonebook" (real DNS) answers with its IP address.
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
                  placeholder="example.com"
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

              {result && !result.invalid && <NslookupOutput result={result} />}

              {result && result.found && (
                <Box sx={{ border: "2px solid", borderColor: "success.main", bgcolor: "#EAF6EC", borderRadius: 3, p: 3, textAlign: "center", animation: `${pop} 0.5s ease-out` }}>
                  <Bi variant="body2" bn="পাওয়া গেছে!" en="Found it!" sx={{ mb: 1.5 }} />
                  <Stack spacing={0.5} alignItems="center">
                    <Typography sx={{ fontFamily: '"Courier New", monospace', fontWeight: 700, fontSize: 18, overflowWrap: "anywhere" }}>{result.name}</Typography>
                    <ArrowForwardIcon color="success" sx={{ transform: "rotate(90deg)" }} />
                    {result.ips.map((ip) => (
                      <Typography key={ip} sx={{ fontFamily: '"Courier New", monospace', fontWeight: 800, fontSize: 30, color: "success.dark" }}>{ip}</Typography>
                    ))}
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5 }}>
                    আইপি অ্যাড্রেস / IP address
                  </Typography>
                </Box>
              )}

              {result?.offline && (
                <Alert severity="info">
                  <Bi variant="body2" bn="এখন ইন্টারনেট নেই, তাই সংরক্ষিত তালিকা থেকে দেখানো হচ্ছে।"
                    en="There is no internet right now, so this comes from a saved list." />
                </Alert>
              )}

              {result && !result.found && (
                <Alert severity="warning">
                  {result.invalid ? (
                    <Bi variant="body2" bn={`"${result.name}" সঠিক ওয়েবসাইটের নাম নয়। যেমন লেখো: example.com`}
                      en={`"${result.name}" is not a valid website name. Write it like: example.com`} />
                  ) : (
                    <Bi variant="body2" bn={`"${result.name}" নামের কোনো ওয়েবসাইট পাওয়া যায়নি। বানান ঠিক আছে কিনা দেখো।`}
                      en={`No website called "${result.name}" was found. Check the spelling.`} />
                  )}
                </Alert>
              )}

              {history.length > 0 && (
                <Box>
                  <Typography variant="overline" color="secondary">তোমার খোঁজা নাম / Your lookups</Typography>
                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    {history.map((h) => (
                      <Chip key={h.name} variant="outlined" color={h.found ? "success" : "default"}
                        label={h.found ? `${h.name} → ${h.ips[0]}` : `${h.name} → ?`} sx={{ fontFamily: "monospace" }} />
                    ))}
                  </Stack>
                </Box>
              )}

              <Link component={RouterLink} to="/ctf" underline="hover" sx={{ alignSelf: "flex-start" }}>
                ← চ্যালেঞ্জে ফিরে যাও / Back to challenges
              </Link>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
