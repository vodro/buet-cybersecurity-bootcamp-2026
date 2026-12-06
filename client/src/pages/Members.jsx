import { useEffect, useState } from "react";
import { Alert, Box, Button, Card, CardContent, CircularProgress, IconButton, InputAdornment, Stack, TextField, Tooltip } from "@mui/material";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import GroupsIcon from "@mui/icons-material/Groups";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import { Bi, bt } from "../components/Bi";

const DEFAULT_FIELDS = 5;
const MAX_FIELDS = 10;
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const bnNum = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[d]);

export default function Members() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const firstTime = !!user?.needs_members;
  const [names, setNames] = useState(null);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/members")
      .then((d) => setNames([...d.names, ...Array(Math.max(0, DEFAULT_FIELDS - d.names.length)).fill("")]))
      .catch((err) => setError(err.bi));
  }, []);

  if (!names) {
    return error ? <Alert severity="error"><Bi variant="body2" bn={error.bn} en={error.en} /></Alert>
      : <Box sx={{ display: "grid", placeItems: "center", py: 8 }}><CircularProgress /></Box>;
  }

  const setName = (i, v) => {
    setSaved(false);
    setNames(names.map((n, j) => (j === i ? v : n)));
  };
  const filled = names.filter((n) => n.trim()).length;

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const d = await api("/members", { method: "PUT", body: { names } });
      setUser(d.user);
      setSaved(true);
      if (firstTime) navigate("/ctf");
    } catch (err) {
      setError(err.bi);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 640, mx: "auto" }}>
      <Card>
        <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
          <Stack spacing={2.5} component="form" onSubmit={submit}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box sx={{ width: 52, height: 52, borderRadius: "50%", bgcolor: "secondary.main", color: "white", display: "grid", placeItems: "center", flexShrink: 0 }}>
                <GroupsIcon />
              </Box>
              <Bi variant="h5" bn={`${user.display_name} গ্রুপের সদস্য`} en={`Members of group ${user.display_name}`} />
            </Stack>

            <Bi variant="body1"
              bn={firstTime ? "শুরু করার আগে তোমাদের গ্রুপের সবার নাম লেখো। বাংলা বা ইংরেজি, যেকোনোভাবে লিখতে পারো।" : "তোমাদের গ্রুপের সদস্যদের নাম এখানে বদলাতে পারো।"}
              en={firstTime ? "Before you start, write the name of everyone in your group. Bangla or English, both are fine." : "You can change your group members' names here."} />

            {error && <Alert severity="error"><Bi variant="body2" bn={error.bn} en={error.en} /></Alert>}
            {saved && !firstTime && <Alert severity="success"><Bi variant="body2" bn="নাম সংরক্ষণ হয়েছে।" en="Names saved." /></Alert>}

            {names.map((n, i) => (
              <TextField
                key={i}
                label={bt(`সদস্য ${bnNum(i + 1)}`, `Member ${i + 1}`)}
                value={n}
                onChange={(e) => setName(i, e.target.value)}
                autoFocus={i === 0}
                inputProps={{ maxLength: 60 }}
                fullWidth
                InputProps={i >= DEFAULT_FIELDS ? {
                  endAdornment: (
                    <InputAdornment position="end">
                      <Tooltip title={bt("সরিয়ে দাও", "Remove")}>
                        <IconButton edge="end" onClick={() => setNames(names.filter((_, j) => j !== i))}><CloseIcon /></IconButton>
                      </Tooltip>
                    </InputAdornment>
                  ),
                } : undefined}
              />
            ))}

            {names.length < MAX_FIELDS && (
              <Button variant="outlined" startIcon={<PersonAddAlt1Icon />} onClick={() => setNames([...names, ""])} sx={{ alignSelf: "flex-start" }}>
                {bt("আরেকজন সদস্য যোগ করো", "Add another member")}
              </Button>
            )}

            <Button type="submit" variant="contained" color="secondary" size="large" disabled={busy || filled === 0}>
              {firstTime ? bt("সংরক্ষণ করে শুরু করো", "Save and start") : bt("সংরক্ষণ করো", "Save")}
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
