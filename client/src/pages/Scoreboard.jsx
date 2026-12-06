import { useEffect, useState } from "react";
import { Alert, Box, Card, CircularProgress, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import GroupsIcon from "@mui/icons-material/Groups";
import { api } from "../api";
import { Bi } from "../components/Bi";

const medal = ["#D4A017", "#9E9E9E", "#B87333"];

// Tooltip body: the group's members
function MembersTip({ group, members }) {
  return (
    <Box sx={{ p: 0.5, minWidth: 160 }}>
      <Box sx={{ fontWeight: 700, fontSize: 13, mb: 0.5 }}>{`${group}: সদস্য / Members`}</Box>
      {members.length === 0 ? (
        <Box sx={{ fontSize: 12, opacity: 0.85 }}>এখনো নাম দেওয়া হয়নি / No names yet</Box>
      ) : (
        <Box component="ol" sx={{ m: 0, pl: 2.5, fontSize: 13, lineHeight: 1.6 }}>
          {members.map((m, i) => <li key={i}>{m}</li>)}
        </Box>
      )}
    </Box>
  );
}

export default function Scoreboard() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = () => api("/scoreboard").then((d) => setRows(d.scoreboard)).catch((err) => setError(err.bi));
    load();
    const t = setInterval(load, 15000); // refresh every 15 seconds
    return () => clearInterval(t);
  }, []);

  if (error) return <Alert severity="error"><Bi variant="body2" bn={error.bn} en={error.en} /></Alert>;
  if (!rows) return <Box sx={{ display: "grid", placeItems: "center", py: 8 }}><CircularProgress /></Box>;

  return (
    <Stack spacing={3}>
      <Bi variant="h4" bn="স্কোরবোর্ড" en="Scoreboard" />
      <Card>
        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: "primary.main", "& th": { color: "white" } }}>
              <TableRow>
                <TableCell width={90}><Bi variant="body2" color="inherit" bn="অবস্থান" en="Rank" /></TableCell>
                <TableCell><Bi variant="body2" color="inherit" bn="গ্রুপ" en="Group" /></TableCell>
                <TableCell align="right"><Bi variant="body2" color="inherit" bn="সমাধান" en="Solved" /></TableCell>
                <TableCell align="right"><Bi variant="body2" color="inherit" bn="পয়েন্ট" en="Points" /></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4}>
                    <Bi variant="body2" align="center" bn="এখনো কোনো গ্রুপ নেই।" en="No groups yet." />
                  </TableCell>
                </TableRow>
              )}
              {rows.map((r) => (
                <Tooltip key={r.rank} title={<MembersTip group={r.name} members={r.members} />} placement="bottom-start" arrow followCursor>
                  <TableRow hover sx={{ cursor: "default", "&:nth-of-type(even)": { bgcolor: "#F7FAFC" } }}>
                    <TableCell sx={{ fontWeight: 700 }}>
                      {r.rank <= 3 && r.points > 0 ? <EmojiEventsIcon sx={{ color: medal[r.rank - 1], verticalAlign: "middle" }} /> : r.rank}
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {r.name}
                      <GroupsIcon fontSize="small" sx={{ ml: 1, color: "text.disabled", verticalAlign: "middle" }} />
                    </TableCell>
                    <TableCell align="right">{r.solved}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>{r.points}</TableCell>
                  </TableRow>
                </Tooltip>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Stack>
  );
}
