import { useState } from "react";
import { Alert, Box, Button, Card, CardContent, Link, Stack, TextField } from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { Link as RouterLink, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { Bi, bt } from "../components/Bi";

export default function Login() {
  const { user, config, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/ctf" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(username, password);
      navigate("/ctf");
    } catch (err) {
      setError(err.bi);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", bgcolor: "primary.main", p: 2,
      backgroundImage: "radial-gradient(circle at 20% 20%, rgba(42,157,143,0.35), transparent 45%)" }}>
      <Card sx={{ width: "100%", maxWidth: 420, borderRadius: 4 }}>
        <CardContent sx={{ p: 4 }}>
          <Stack spacing={3} component="form" onSubmit={submit}>
            <Box sx={{ textAlign: "center" }}>
              <Box sx={{ display: "inline-grid", placeItems: "center", width: 56, height: 56, borderRadius: "50%", bgcolor: "secondary.main", color: "white", mb: 1.5 }}>
                <LockOutlinedIcon />
              </Box>
              <Bi variant="h5" bn={config.name.bn} en={config.name.en} />
            </Box>

            <Bi variant="body2" align="center" bn="তোমার গ্রুপের লগইন কার্ড থেকে ইউজারনেম ও পাসওয়ার্ড লেখো।"
              en="Enter the username and password from your group's login card." />

            {error && (
              <Alert severity="error">
                <Bi variant="body2" bn={error.bn} en={error.en} />
              </Alert>
            )}

            <TextField label={bt("ইউজারনেম", "Username")} value={username} onChange={(e) => setUsername(e.target.value)}
              autoFocus autoComplete="username" required fullWidth />
            <TextField label={bt("পাসওয়ার্ড", "Password")} type="password" value={password}
              onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required fullWidth />

            <Button type="submit" variant="contained" color="secondary" size="large" disabled={busy}>
              {bt("লগইন", "Log in")}
            </Button>
            <Link component={RouterLink} to="/" underline="hover" sx={{ textAlign: "center" }}>
              ← হোম / Home
            </Link>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
