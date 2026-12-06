import { useCallback, useEffect, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel,
  Grid2 as Grid, IconButton, Stack, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Tooltip,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import GroupAddIcon from "@mui/icons-material/GroupAdd";
import LockIcon from "@mui/icons-material/Lock";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import { Link as RouterLink } from "react-router-dom";
import { api } from "../api";
import { Bi, bt } from "../components/Bi";

function CreateGroup({ onCreated }) {
  const [form, setForm] = useState({ display_name: "", username: "", password: "" });
  const [msg, setMsg] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api("/admin/users", { method: "POST", body: form });
      setMsg({ severity: "success", bn: `গ্রুপ "${form.display_name}" তৈরি হয়েছে।`, en: `Group "${form.display_name}" created.` });
      setForm({ display_name: "", username: "", password: "" });
      onCreated();
    } catch (err) {
      setMsg({ severity: "error", ...err.bi });
    }
  };

  return (
    <Card>
      <CardContent>
        <Stack spacing={2} component="form" onSubmit={submit}>
          <Bi variant="h6" bn="নতুন গ্রুপ অ্যাকাউন্ট" en="New group account" />
          {msg && <Alert severity={msg.severity}><Bi variant="body2" bn={msg.bn} en={msg.en} /></Alert>}
          <TextField label={bt("গ্রুপের নাম", "Group name")} value={form.display_name} onChange={set("display_name")} required fullWidth />
          <TextField label={bt("ইউজারনেম", "Username")} value={form.username} onChange={set("username")} required fullWidth
            helperText="ছোট হাতের অক্ষর, সংখ্যা, - বা _ / small letters, numbers, - or _" />
          <TextField label={bt("পাসওয়ার্ড", "Password")} value={form.password} onChange={set("password")} required fullWidth
            helperText="কমপক্ষে ২ অক্ষর / at least 2 characters" />
          <Button type="submit" variant="contained" color="secondary" startIcon={<GroupAddIcon />}>
            {bt("গ্রুপ তৈরি করো", "Create group")}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}

// Opens the CTF solutions to every group. Off until the admin turns it on after the contest.
function SolutionsSwitch() {
  const [open, setOpen] = useState(null); // null while loading
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    api("/admin/settings").then((d) => setOpen(d.solutions_open)).catch((err) => setError(err.bi));
  }, []);

  const save = async (value) => {
    setBusy(true);
    setError(null);
    try {
      const d = await api("/admin/settings", { method: "PUT", body: { solutions_open: value } });
      setOpen(d.solutions_open);
    } catch (err) {
      setError(err.bi);
    } finally {
      setBusy(false);
      setConfirm(false);
    }
  };

  return (
    <Card sx={{ borderColor: open ? "warning.main" : undefined, borderWidth: open ? 2 : undefined, bgcolor: open ? "#FFF4D6" : undefined }}>
      <CardContent>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }} justifyContent="space-between">
          <Stack direction="row" spacing={1.5} alignItems="center">
            {open ? <LockOpenIcon color="warning" fontSize="large" /> : <LockIcon color="action" fontSize="large" />}
            <Box>
              <Bi variant="h6" bn="সিটিএফের সমাধান" en="CTF solutions" />
              <Bi
                variant="body2"
                bn={open
                  ? "খোলা: সব গ্রুপ প্রতিটি চ্যালেঞ্জের সমাধান আর ফ্ল্যাগ দেখতে পাচ্ছে। এখন উত্তর দিলে পয়েন্ট যোগ হয় না।"
                  : "বন্ধ: শিক্ষার্থীরা সমাধান দেখতে পায় না। প্রতিযোগিতা শেষ হলে খোলো।"}
                en={open
                  ? "Open: every group can see each challenge's solution and flag. New answers give no points."
                  : "Closed: students cannot see the solutions. Open them when the contest is over."}
              />
            </Box>
          </Stack>
          <FormControlLabel
            sx={{ flexShrink: 0 }}
            label={open ? bt("খোলা", "Open") : bt("বন্ধ", "Closed")}
            control={
              <Switch
                color="warning"
                checked={!!open}
                disabled={open === null || busy}
                onChange={(e) => (e.target.checked ? setConfirm(true) : save(false))}
                inputProps={{ "aria-label": "Show CTF solutions to students" }}
              />
            }
          />
        </Stack>
        {error && <Alert severity="error" sx={{ mt: 2 }}><Bi variant="body2" bn={error.bn} en={error.en} /></Alert>}
      </CardContent>

      <Dialog open={confirm} onClose={() => setConfirm(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{bt("সমাধান খুলে দেবে?", "Open the solutions?")}</DialogTitle>
        <DialogContent>
          <Bi
            variant="body2"
            bn="সব গ্রুপ প্রতিটি চ্যালেঞ্জের সমাধান আর ফ্ল্যাগ দেখবে। এরপর উত্তর দিলে পয়েন্ট যোগ হবে না, তাই স্কোরবোর্ড আর বদলাবে না। প্রতিযোগিতা শেষ হলেই খোলো।"
            en="Every group will see each challenge's solution and flag. Answers after this give no points, so the scoreboard stops changing. Open them only when the contest is over."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirm(false)}>{bt("না", "Cancel")}</Button>
          <Button variant="contained" color="warning" disabled={busy} onClick={() => save(true)}>
            {bt("হ্যাঁ, খুলে দাও", "Yes, open them")}
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    api("/admin/users").then((d) => setUsers(d.users)).catch((err) => setError(err.bi));
  }, []);
  useEffect(load, [load]);

  const remove = async (u) => {
    if (!window.confirm(`"${u.display_name}" গ্রুপ ও তার সব উত্তর মুছে ফেলবে?\nDelete group "${u.display_name}" and all its answers?`)) return;
    try {
      await api(`/admin/users/${u.id}`, { method: "DELETE" });
      load();
    } catch (err) {
      setError(err.bi);
    }
  };

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "flex-end" }} spacing={2}>
        <Bi variant="h4" bn="অ্যাডমিন" en="Admin" />
        <Button component={RouterLink} to="/ctf/admin/cards" variant="contained" startIcon={<PictureAsPdfIcon />}>
          {bt("লগইন কার্ড ডাউনলোড (PDF)", "Download login cards (PDF)")}
        </Button>
      </Stack>
      {error && <Alert severity="error"><Bi variant="body2" bn={error.bn} en={error.en} /></Alert>}
      <SolutionsSwitch />
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <CreateGroup onCreated={load} />
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              <Bi variant="h6" bn={`গ্রুপসমূহ (${users.length})`} en={`Groups (${users.length})`} sx={{ mb: 2 }} />
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell><Bi variant="body2" bn="গ্রুপ" en="Group" /></TableCell>
                      <TableCell><Bi variant="body2" bn="ইউজারনেম" en="Username" /></TableCell>
                      <TableCell><Bi variant="body2" bn="পাসওয়ার্ড" en="Password" /></TableCell>
                      <TableCell align="right"><Bi variant="body2" bn="সমাধান" en="Solved" /></TableCell>
                      <TableCell align="right"><Bi variant="body2" bn="পয়েন্ট" en="Points" /></TableCell>
                      <TableCell />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6}><Bi variant="body2" bn="এখনো কোনো গ্রুপ নেই।" en="No groups yet." /></TableCell>
                      </TableRow>
                    )}
                    {users.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell>
                          <Box sx={{ fontWeight: 600 }}>{u.display_name}</Box>
                          <Box sx={{ fontSize: 12, color: u.members?.length ? "text.secondary" : "warning.main" }}>
                            {u.members?.length ? u.members.join(", ") : "সদস্যের নাম দেওয়া হয়নি / No members yet"}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ fontFamily: "monospace" }}>{u.username}</TableCell>
                        <TableCell sx={{ fontFamily: "monospace", fontWeight: 700 }}>{u.card_password ?? "—"}</TableCell>
                        <TableCell align="right">{u.solved}</TableCell>
                        <TableCell align="right">{u.points}</TableCell>
                        <TableCell align="right">
                          <Tooltip title={bt("মুছে ফেলো", "Delete")}>
                            <IconButton size="small" color="error" onClick={() => remove(u)}>
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}
