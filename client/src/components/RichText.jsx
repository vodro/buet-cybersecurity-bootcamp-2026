import { Box, Link, Typography } from "@mui/material";

// Renders challenge text: new lines are kept, `code` is shown in a monospace box,
// and http(s) addresses become links.
const URL_RE = /(https?:\/\/[^\s”"]+)/g;

function withLinks(text, keyBase) {
  return text.split(URL_RE).map((part, i) =>
    URL_RE.test(part) ? (
      <Link key={`${keyBase}-${i}`} href={part} target="_blank" rel="noopener noreferrer" sx={{ wordBreak: "break-all" }}>
        {part}
      </Link>
    ) : (
      part
    )
  );
}

export default function RichText({ text, variant = "body1", color }) {
  return (
    <Typography variant={variant} color={color} component="div" sx={{ whiteSpace: "pre-line", lineHeight: 1.7 }}>
      {String(text || "")
        .split(/(`[^`]+`)/)
        .map((part, i) =>
          part.startsWith("`") ? (
            <Box
              key={i}
              component="code"
              sx={{
                fontFamily: '"Roboto Mono", "Courier New", monospace',
                fontWeight: 700,
                bgcolor: "#EEF4F8",
                border: "1px solid #DCE3EA",
                borderRadius: 1,
                px: 0.75,
                py: 0.1,
                letterSpacing: 1,
              }}
            >
              {part.slice(1, -1)}
            </Box>
          ) : (
            withLinks(part, i)
          )
        )}
    </Typography>
  );
}
