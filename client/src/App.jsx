import { Box, CircularProgress } from "@mui/material";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Members from "./pages/Members";
import DnsPhonebook from "./pages/DnsPhonebook";
import TakaPay from "./pages/TakaPay";
import SpotTheScam from "./pages/SpotTheScam";
import Materials from "./pages/Materials";
import { useAuth } from "./AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Challenges from "./pages/Challenges";
import Scoreboard from "./pages/Scoreboard";
import Admin from "./pages/Admin";
import LoginCards from "./pages/LoginCards";
import Home from "./pages/Home";

function RequireLogin({ children, admin = false }) {
  const { user } = useAuth();
  const location = useLocation();
  if (user === undefined) {
    return <Box sx={{ display: "grid", placeItems: "center", minHeight: "100vh" }}><CircularProgress /></Box>;
  }
  if (!user) return <Navigate to="/login" replace />;
  if (admin && !user.is_admin) return <Navigate to="/ctf" replace />;
  // First login: the group writes its members' names before anything else.
  if (user.needs_members && location.pathname !== "/ctf/members") return <Navigate to="/ctf/members" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {/* Challenge web pages: open without logging in */}
      <Route path="/dns" element={<DnsPhonebook />} />
      <Route path="/takapay-gift" element={<TakaPay />} />
      <Route path="/spot-the-scam" element={<SpotTheScam />} />
      <Route path="/materials" element={<Materials />} />
      {/* Home page: one card per activity (see src/activities.jsx) */}
      <Route path="/" element={<Home />} />
      {/* The CTF, behind login */}
      <Route path="/ctf" element={<RequireLogin><Layout /></RequireLogin>}>
        <Route index element={<Challenges />} />
        <Route path="scoreboard" element={<Scoreboard />} />
        <Route path="members" element={<Members />} />
        <Route path="admin" element={<RequireLogin admin><Admin /></RequireLogin>} />
        <Route path="admin/cards" element={<RequireLogin admin><LoginCards /></RequireLogin>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
