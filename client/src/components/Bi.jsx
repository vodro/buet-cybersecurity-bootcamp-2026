import { Box, Typography } from "@mui/material";

// Bangla on top, English underneath — used for every piece of text on the site.
export function Bi({ bn, en, variant = "body1", align, color, sx, component }) {
  const small = { h4: "subtitle1", h5: "subtitle2", h6: "body2", subtitle1: "body2", body1: "body2", body2: "caption" }[variant] || "caption";
  return (
    <Box sx={{ textAlign: align, ...sx }} component={component}>
      <Typography variant={variant} color={color} sx={{ lineHeight: 1.35 }}>
        {bn}
      </Typography>
      <Typography variant={small} color={color ? color : "text.secondary"} sx={{ opacity: color ? 0.8 : 1 }}>
        {en}
      </Typography>
    </Box>
  );
}

// One-line version for buttons, labels and tabs: "লগইন / Login"
export const bt = (bn, en) => `${bn} / ${en}`;
