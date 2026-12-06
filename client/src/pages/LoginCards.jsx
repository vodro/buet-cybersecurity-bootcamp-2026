import { useEffect, useRef, useState } from "react";
import { Alert, Box, Button, CircularProgress, Stack, TextField, Typography } from "@mui/material";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import PrintIcon from "@mui/icons-material/Print";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Link as RouterLink } from "react-router-dom";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { Bi, bt } from "../components/Bi";

const PER_PAGE = 10; // 2 columns × 5 rows on A4
const NAVY = "#1F3A5F";
const TEAL = "#2A9D8F";

function Card({ card, url, name }) {
  return (
    <Box sx={{ border: "1.5px dashed #9AA9B8", borderRadius: "3mm", overflow: "hidden", display: "flex", flexDirection: "column",
      height: "100%", boxSizing: "border-box", bgcolor: "#fff" }}>
      <Box sx={{ bgcolor: NAVY, color: "#fff", px: "4mm", py: "1.6mm", borderBottom: `1mm solid ${TEAL}` }}>
        <Box sx={{ fontSize: "11pt", fontWeight: 700, lineHeight: 1.25 }}>{name.bn}</Box>
        <Box sx={{ fontSize: "8pt", opacity: 0.85 }}>{name.en}</Box>
      </Box>
      <Box sx={{ display: "flex", flexGrow: 1, px: "4mm", py: "2mm", gap: "4mm", alignItems: "center" }}>
        <Box sx={{ textAlign: "center", minWidth: "24mm" }}>
          <Box sx={{ fontSize: "7.5pt", color: "#555" }}>গ্রুপ / Group</Box>
          <Box sx={{ fontSize: "24pt", fontWeight: 800, color: NAVY, lineHeight: 1.1 }}>{card.display_name}</Box>
        </Box>
        <Box sx={{ flexGrow: 1, fontSize: "9pt", lineHeight: 1.5 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span>ইউজারনেম / Username</span>
            <Box component="span" sx={{ fontFamily: '"Courier New", monospace', fontWeight: 700, fontSize: "13pt" }}>{card.username.toUpperCase()}</Box>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span>পাসওয়ার্ড / Password</span>
            <Box component="span" sx={{ fontFamily: '"Courier New", monospace', fontWeight: 700, fontSize: "15pt", color: TEAL }}>
              {card.card_password || "—"}
            </Box>
          </Box>
          <Box sx={{ mt: "1mm", fontSize: "7.5pt", color: "#555" }}>ওয়েবসাইট / Website</Box>
          <Box sx={{ fontFamily: '"Courier New", monospace', fontWeight: 700, fontSize: "9.5pt", wordBreak: "break-all" }}>{url}</Box>
        </Box>
      </Box>
      <Box sx={{ bgcolor: "#EEF4F8", px: "4mm", py: "1mm", fontSize: "6.5pt", color: "#555" }}>
        এই কার্ড অন্য গ্রুপকে দেখাবে না। / Do not show this card to other groups.
      </Box>
    </Box>
  );
}

export default function LoginCards() {
  const { config } = useAuth();
  const [cards, setCards] = useState(null);
  const [url, setUrl] = useState(window.location.origin);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const pagesRef = useRef(null);

  useEffect(() => {
    api("/admin/cards")
      .then((d) => {
        setCards(d.cards);
        if (d.url) setUrl(d.url); // PUBLIC_URL from .env
      })
      .catch((err) => setError(err.bi));
  }, []);

  const downloadPdf = async () => {
    setBusy(true);
    try {
      await document.fonts.ready;
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pages = [...pagesRef.current.querySelectorAll("[data-page]")];
      for (let i = 0; i < pages.length; i++) {
        const canvas = await html2canvas(pages[i], { scale: 2.5, backgroundColor: "#ffffff", useCORS: true });
        if (i > 0) pdf.addPage();
        pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, 210, 297);
      }
      pdf.save("HEAT-CTF-login-cards.pdf");
    } catch (err) {
      console.error(err);
      setError({ bn: "পিডিএফ তৈরি করা যায়নি।", en: "Could not create the PDF." });
    } finally {
      setBusy(false);
    }
  };

  if (error) return <Alert severity="error"><Bi variant="body2" bn={error.bn} en={error.en} /></Alert>;
  if (!cards) return <Box sx={{ display: "grid", placeItems: "center", py: 8 }}><CircularProgress /></Box>;

  const pages = [];
  for (let i = 0; i < cards.length; i += PER_PAGE) pages.push(cards.slice(i, i + PER_PAGE));

  return (
    <Stack spacing={3}>
      <Box className="no-print">
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} justifyContent="space-between" alignItems={{ md: "flex-end" }}>
          <Bi variant="h4" bn="লগইন কার্ড" en="Login cards" />
          <Stack direction="row" spacing={1}>
            <Button component={RouterLink} to="/admin" startIcon={<ArrowBackIcon />}>{bt("ফিরে যাও", "Back")}</Button>
            <Button variant="outlined" startIcon={<PrintIcon />} onClick={() => window.print()}>{bt("প্রিন্ট", "Print")}</Button>
            <Button variant="contained" color="secondary" startIcon={busy ? <CircularProgress size={18} color="inherit" /> : <PictureAsPdfIcon />}
              onClick={downloadPdf} disabled={busy || cards.length === 0}>
              {bt("পিডিএফ ডাউনলোড", "Download PDF")}
            </Button>
          </Stack>
        </Stack>
        <Alert severity="info" variant="outlined" sx={{ mt: 2 }}>
          <Bi variant="body2"
            bn="কার্ডে ল্যাবের সার্ভারের ঠিকানা লেখো (যেমন http://192.168.1.50:8080), যাতে শিক্ষার্থীরা তাদের কম্পিউটার থেকে খুলতে পারে।"
            en="Write the lab server's address on the cards (for example http://192.168.1.50:8080), so students can open it from their PCs." />
        </Alert>
        <TextField label={bt("কার্ডে ওয়েবসাইটের ঠিকানা", "Website address on the cards")} value={url}
          onChange={(e) => setUrl(e.target.value)} fullWidth sx={{ mt: 2, maxWidth: 520 }} />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {`${cards.length} টি গ্রুপ, ${pages.length} পৃষ্ঠা / ${cards.length} groups, ${pages.length} pages`}
        </Typography>
      </Box>

      <Stack spacing={3} ref={pagesRef} alignItems="center" className="print-area">
        {pages.map((page, p) => (
          <Box key={p} data-page className="print-page"
            sx={{ width: "210mm", height: "297mm", bgcolor: "#fff", boxShadow: "0 2px 12px rgba(0,0,0,0.12)", p: "10mm",
              boxSizing: "border-box", display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "repeat(5, 1fr)", gap: "5mm" }}>
            {page.map((card) => <Card key={card.username} card={card} url={url} name={config.name} />)}
          </Box>
        ))}
      </Stack>
    </Stack>
  );
}
