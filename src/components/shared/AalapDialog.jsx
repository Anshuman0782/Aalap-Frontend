import React from "react";
import { Box, Dialog, IconButton, Stack, Typography, useMediaQuery } from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";

// Shared dialog shell in Aalap colours: dark indigo header with an icon,
// title and subtitle, a scrolling body and an optional footer.
// Full screen on phones.
const AalapDialog = ({ open, onClose, icon, title, subtitle, children, footer, maxWidth = 440, header }) => {
  const phone = useMediaQuery("(max-width:599.95px)");
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={phone}
      PaperProps={{
        sx: {
          width: "100%",
          maxWidth: phone ? "100%" : maxWidth,
          borderRadius: phone ? 0 : "22px",
          overflow: "hidden",
          bgcolor: "#f7f6fc",
          display: "flex",
          flexDirection: "column",
          maxHeight: phone ? "100%" : "min(640px, 88vh)",
        },
      }}
    >
      <Box
        sx={{
          position: "relative",
          flexShrink: 0,
          color: "white",
          px: 2.5,
          pt: phone ? "max(16px, env(safe-area-inset-top))" : 2.25,
          pb: 2.25,
          background: "linear-gradient(120deg, #1e1e3f 0%, #2c2c54 50%, #474787 100%)",
          overflow: "hidden",
          "&::after": {
            content: '""',
            position: "absolute",
            width: 180,
            height: 180,
            borderRadius: "50%",
            right: -60,
            top: -90,
            background: "radial-gradient(circle, rgba(234,112,112,0.45), transparent 70%)",
            pointerEvents: "none",
          },
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ position: "relative", zIndex: 1 }}>
          {icon && (
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: "14px",
                flexShrink: 0,
                display: "grid",
                placeItems: "center",
                background: "linear-gradient(135deg, #ea7070, #c25a8a)",
                boxShadow: "0 6px 16px rgba(234,112,112,0.35)",
              }}
            >
              {icon}
            </Box>
          )}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700, fontSize: 18, lineHeight: 1.25 }}>{title}</Typography>
            {subtitle && (
              <Typography variant="body2" sx={{ opacity: 0.7 }} noWrap>
                {subtitle}
              </Typography>
            )}
          </Box>
          <IconButton onClick={onClose} sx={{ color: "white", bgcolor: "rgba(255,255,255,0.08)" }} aria-label="Close">
            <CloseIcon />
          </IconButton>
        </Stack>
        {header && <Box sx={{ mt: 2, position: "relative", zIndex: 1 }}>{header}</Box>}
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", minHeight: 160 }}>{children}</Box>

      {footer && (
        <Box sx={{ flexShrink: 0, p: 2, pb: phone ? "max(16px, env(safe-area-inset-bottom))" : 2, bgcolor: "white", borderTop: "1px solid rgba(59,59,114,0.08)" }}>
          {footer}
        </Box>
      )}
    </Dialog>
  );
};

// Rounded search field used inside dialog headers
export const DialogSearch = ({ value, onChange, placeholder, autoFocus, icon }) => (
  <Stack
    direction="row"
    alignItems="center"
    spacing={1}
    sx={{
      bgcolor: "rgba(255,255,255,0.12)",
      border: "1px solid rgba(255,255,255,0.14)",
      borderRadius: "14px",
      px: 1.5,
      height: 44,
      "&:focus-within": { bgcolor: "rgba(255,255,255,0.18)", borderColor: "rgba(255,255,255,0.35)" },
    }}
  >
    {icon}
    <Box
      component="input"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      autoFocus={autoFocus}
      sx={{
        flex: 1,
        border: 0,
        outline: 0,
        bgcolor: "transparent",
        color: "white",
        font: "inherit",
        fontSize: 15,
        "&::placeholder": { color: "rgba(255,255,255,0.6)" },
      }}
    />
  </Stack>
);

// Friendly empty / info state
export const EmptyState = ({ icon, title, text }) => (
  <Stack alignItems="center" spacing={1} sx={{ py: 6, px: 3, textAlign: "center" }}>
    <Box
      sx={{
        width: 72,
        height: 72,
        borderRadius: "50%",
        display: "grid",
        placeItems: "center",
        color: "#5a4a9c",
        bgcolor: "rgba(90,74,156,0.1)",
        mb: 0.5,
        "& svg": { fontSize: 34 },
      }}
    >
      {icon}
    </Box>
    <Typography sx={{ fontWeight: 700, color: "#2c2c54" }}>{title}</Typography>
    {text && (
      <Typography variant="body2" sx={{ color: "rgba(44,44,84,0.6)", maxWidth: 280 }}>
        {text}
      </Typography>
    )}
  </Stack>
);

export default AalapDialog;
