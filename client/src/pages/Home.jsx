import { useEffect } from "react";
import { Box, Card, CardActionArea, Chip, Container, Grid2 as Grid, Stack, Typography } from "@mui/material";
import { keyframes } from "@emotion/react";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Link as RouterLink } from "react-router-dom";
import { ACTIVITIES, HOME_SUBTITLE, HOME_TITLE } from "../activities";

const rise = keyframes`
  from { transform: translateY(16px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
`;

function ActivityCard({ a, i }) {
  const Icon = a.icon;
  const external = !!a.href;
  const linkProps = external
    ? { component: "a", href: a.href, target: "_blank", rel: "noopener noreferrer" }
    : { component: RouterLink, to: a.path };
  return (
    <Card sx={{ height: "100%", borderRadius: 4, border: "none", overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
      animation: `${rise} 0.45s ease-out ${i * 0.08}s both`, transition: "transform 0.15s", "&:hover": { transform: "translateY(-4px)" } }}>
      <CardActionArea {...linkProps} sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch" }}>
        <Box sx={{ bgcolor: a.color, color: "white", p: 3, position: "relative" }}>
          <Box sx={{ width: 64, height: 64, borderRadius: 3, bgcolor: "rgba(255,255,255,0.18)", display: "grid", placeItems: "center" }}>
            <Icon sx={{ fontSize: 38 }} />
          </Box>
          {a.badge && (
            <Chip size="small" label={`${a.badge.bn} / ${a.badge.en}`}
              sx={{ position: "absolute", top: 16, right: 16, bgcolor: "rgba(255,255,255,0.9)", color: a.color, fontWeight: 700 }} />
          )}
        </Box>
        <Stack spacing={1} sx={{ p: 3, flexGrow: 1 }}>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>{a.title.bn}</Typography>
          <Typography variant="subtitle1" color="text.secondary" sx={{ mt: "0 !important" }}>{a.title.en}</Typography>
          <Typography sx={{ pt: 1 }}>{a.description.bn}</Typography>
          <Typography variant="body2" color="text.secondary">{a.description.en}</Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Stack direction="row" spacing={1} alignItems="center" sx={{ color: a.color, fontWeight: 700, pt: 1 }}>
            <span>শুরু করো / Start</span>
            <ArrowForwardIcon fontSize="small" />
          </Stack>
        </Stack>
      </CardActionArea>
    </Card>
  );
}

// Home page: one card per activity. The list lives in src/activities.jsx.
export default function Home() {
  useEffect(() => {
    document.title = HOME_TITLE.en;
    return () => { document.title = "HEAT CTF"; };
  }, []);

  return (
    <Box sx={{ minHeight: "100vh", background: "linear-gradient(160deg, #1F3A5F 0%, #24476F 50%, #2A9D8F 140%)", py: { xs: 4, sm: 8 } }}>
      <Container maxWidth="lg">
        <Box sx={{ textAlign: "center", color: "white", mb: { xs: 4, sm: 6 } }}>
          <Typography variant="h3" sx={{ fontWeight: 800, fontSize: { xs: 30, sm: 44 } }}>{HOME_TITLE.bn}</Typography>
          <Typography variant="h6" sx={{ opacity: 0.85, fontWeight: 400 }}>{HOME_TITLE.en}</Typography>
          <Box sx={{ width: 80, height: 4, bgcolor: "secondary.light", borderRadius: 2, mx: "auto", my: 2.5 }} />
          <Typography sx={{ opacity: 0.95 }}>{HOME_SUBTITLE.bn}</Typography>
          <Typography variant="body2" sx={{ opacity: 0.75 }}>{HOME_SUBTITLE.en}</Typography>
        </Box>
        <Grid container spacing={3} justifyContent="center">
          {ACTIVITIES.map((a, i) => (
            <Grid key={a.key} size={{ xs: 12, sm: 6, md: 4 }}>
              <ActivityCard a={a} i={i} />
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
