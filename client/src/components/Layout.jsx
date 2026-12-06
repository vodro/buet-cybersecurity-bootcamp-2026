import { AppBar, Box, Button, Container, Stack, Toolbar, Typography } from "@mui/material";
import FlagIcon from "@mui/icons-material/Flag";
import LeaderboardIcon from "@mui/icons-material/Leaderboard";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import LogoutIcon from "@mui/icons-material/Logout";
import GroupsIcon from "@mui/icons-material/Groups";
import HomeIcon from "@mui/icons-material/Home";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

function NavButton({ to, icon, bn, en, end = false }) {
  return (
    <Button
      component={NavLink}
      to={to}
      end={end}
      color="inherit"
      startIcon={icon}
      sx={{ "&.active": { bgcolor: "rgba(255,255,255,0.16)" }, lineHeight: 1.1, textAlign: "left", px: 1.5 }}
    >
      <Box>
        <Box sx={{ fontSize: 15 }}>{bn}</Box>
        <Box sx={{ fontSize: 11, opacity: 0.8, fontWeight: 400 }}>{en}</Box>
      </Box>
    </Button>
  );
}

export default function Layout() {
  const { user, config, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar className="no-print" position="sticky" color="primary" elevation={0} sx={{ borderBottom: "3px solid", borderColor: "secondary.main" }}>
        <Toolbar sx={{ gap: 1, flexWrap: "wrap", py: 0.5 }}>
          <FlagIcon sx={{ color: "secondary.light" }} />
          <Box sx={{ mr: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>{config.name.bn}</Typography>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>{config.name.en}</Typography>
          </Box>
          <Stack direction="row" spacing={0.5} sx={{ flexGrow: 1 }}>
            <NavButton to="/" end icon={<HomeIcon />} bn="হোম" en="Home" />
            <NavButton to="/ctf" end icon={<FlagIcon />} bn="চ্যালেঞ্জ" en="Challenges" />
            <NavButton to="/ctf/scoreboard" icon={<LeaderboardIcon />} bn="স্কোরবোর্ড" en="Scoreboard" />
            {!user?.is_admin && <NavButton to="/ctf/members" icon={<GroupsIcon />} bn="সদস্য" en="Members" />}
            {user?.is_admin && <NavButton to="/ctf/admin" icon={<AdminPanelSettingsIcon />} bn="অ্যাডমিন" en="Admin" />}
          </Stack>
          <Typography variant="body2" sx={{ opacity: 0.9, mr: 1 }}>{user?.display_name}</Typography>
          <Button
            color="inherit"
            variant="outlined"
            size="small"
            startIcon={<LogoutIcon />}
            onClick={async () => {
              await logout();
              navigate("/");
            }}
            sx={{ borderColor: "rgba(255,255,255,0.5)" }}
          >
            লগআউট / Logout
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Outlet />
      </Container>
    </Box>
  );
}
