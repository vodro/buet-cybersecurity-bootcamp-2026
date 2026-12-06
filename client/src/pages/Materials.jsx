import { useEffect, useState } from "react";
import { Alert, Box, Button, Card, Chip, CircularProgress, Container, Grid2 as Grid, Link, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import DownloadIcon from "@mui/icons-material/Download";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import { api } from "../api";
import { Bi } from "../components/Bi";

// Slides and handouts as PDFs (no login). The list comes from materials/materials.json on the server;
// facilitator kits appear only for the admin account.

const size = (bytes) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

function ItemCard({ it }) {
  const facilitator = it.for !== "everyone";
  return (
    <Card sx={{ height: "100%", borderRadius: 3, border: "none", boxShadow: "0 8px 24px rgba(0,0,0,0.22)", display: "flex", flexDirection: "column" }}>
      <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ p: 2, flexGrow: 1 }}>
        <PictureAsPdfIcon sx={{ color: "#C0392B", fontSize: 38, flexShrink: 0, mt: 0.25 }} />
        <Box sx={{ minWidth: 0 }}>
          {(it.time || facilitator) && (
            <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap" sx={{ mb: 0.75 }}>
              {it.time && <Chip size="small" label={`${it.time.bn} · ${it.time.en}`} />}
              {facilitator && <Chip size="small" color="warning" label="সহায়কদের জন্য / Facilitators" />}
            </Stack>
          )}
          <Typography sx={{ fontWeight: 800, lineHeight: 1.35 }}>{it.title.bn}</Typography>
          <Typography variant="body2" color="text.secondary">{it.title.en}</Typography>
          {it.description && (
            <>
              <Typography variant="body2" sx={{ mt: 1 }}>{it.description.bn}</Typography>
              <Typography variant="caption" color="text.secondary" component="div">{it.description.en}</Typography>
            </>
          )}
          <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.75 }}>{`PDF · ${size(it.size)}`}</Typography>
        </Box>
      </Stack>
      <Stack direction="row" spacing={1} sx={{ px: 2, pb: 2 }}>
        <Button variant="contained" size="small" startIcon={<OpenInNewIcon />} href={it.url} target="_blank" rel="noopener noreferrer">
          খোলো / Open
        </Button>
        <Button variant="outlined" size="small" startIcon={<DownloadIcon />} href={it.url} download={it.file}>
          ডাউনলোড / Download
        </Button>
      </Stack>
    </Card>
  );
}

export default function Materials() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.title = "Materials";
    api("/materials").then(setData).catch((err) => setError(err.bi));
    return () => { document.title = "HEAT CTF"; };
  }, []);

  // groups in the order of materials.json; anything without a known group goes last
  const sections = [];
  if (data) {
    const known = new Set(data.groups.map((g) => g.id));
    for (const g of data.groups) {
      const items = data.items.filter((it) => it.group === g.id);
      if (items.length) sections.push({ id: g.id, title: g.title, items });
    }
    const rest = data.items.filter((it) => !known.has(it.group));
    if (rest.length) sections.push({ id: "_other", title: { bn: "অন্যান্য", en: "Other" }, items: rest });
  }

  return (
    <Box sx={{ minHeight: "100vh", background: "linear-gradient(160deg, #1F3A5F 0%, #24476F 50%, #2A9D8F 140%)", py: { xs: 3, sm: 6 } }}>
      <Container maxWidth="lg">
        <Stack spacing={3}>
          <Box sx={{ color: "white" }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <MenuBookIcon sx={{ fontSize: 40 }} />
              <Bi variant="h4" color="inherit" bn="উপকরণ" en="Materials" />
            </Stack>
            <Link component={RouterLink} to="/" underline="hover" sx={{ color: "rgba(255,255,255,0.85)", display: "inline-block", mt: 1 }}>
              ← হোম / Home
            </Link>
          </Box>

          {error && <Alert severity="error"><Bi variant="body2" bn={error.bn} en={error.en} /></Alert>}
          {!data && !error && <Box sx={{ display: "grid", placeItems: "center", py: 8 }}><CircularProgress sx={{ color: "white" }} /></Box>}

          {data?.admin && (
            <Alert severity="warning">
              <Bi variant="body2" bn="তুমি অ্যাডমিন হিসেবে লগইন করা, তাই সহায়কদের কিটও দেখছ। শিক্ষার্থীরা এগুলো দেখতে পায় না।"
                en="You are logged in as admin, so you also see the facilitator kits. Students do not see them." />
            </Alert>
          )}
          {data && sections.length === 0 && (
            <Alert severity="info"><Bi variant="body2" bn="এখনো কোনো উপকরণ রাখা হয়নি।" en="No materials yet." /></Alert>
          )}

          {sections.map((s) => (
            <Box key={s.id}>
              <Bi variant="h6" color="white" bn={s.title.bn} en={s.title.en} sx={{ mb: 1.5 }} />
              <Grid container spacing={2}>
                {s.items.map((it) => (
                  <Grid key={it.file} size={{ xs: 12, sm: 6, md: 4 }}>
                    <ItemCard it={it} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          ))}
        </Stack>
      </Container>
    </Box>
  );
}
