import React from "react";
import { Avatar, Box, Button, Dialog, Stack, Typography } from "@mui/material";
import { IosShare as ShareIcon, AddBoxOutlined as AddBoxIcon } from "@mui/icons-material";

const Step = ({ n, children }) => (
  <Stack direction="row" spacing={1.5} alignItems="center">
    <Box
      sx={{
        width: 28,
        height: 28,
        flexShrink: 0,
        borderRadius: "50%",
        bgcolor: "#ea7070",
        color: "white",
        fontWeight: 700,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {n}
    </Box>
    <Typography component="div" sx={{ display: "flex", alignItems: "center", gap: 0.5, flexWrap: "wrap" }}>
      {children}
    </Typography>
  </Stack>
);

// Shown on iPhone / iPad (no one-tap install there) and as a fallback elsewhere.
const InstallAppDialog = ({ open, onClose, ios }) => (
  <Dialog open={open} onClose={onClose} PaperProps={{ sx: { borderRadius: "20px", p: 3, maxWidth: 360 } }}>
    <Stack alignItems="center" spacing={1} sx={{ mb: 2 }}>
      <Avatar src="/icons/icon-192.png" variant="rounded" sx={{ width: 64, height: 64, borderRadius: "16px" }} />
      <Typography variant="h6" fontWeight={700}>
        Install Aalap
      </Typography>
      <Typography variant="body2" color="text.secondary" textAlign="center">
        Get Aalap on your home screen and open it like any other app.
      </Typography>
    </Stack>

    <Stack spacing={1.5}>
      {ios ? (
        <>
          <Step n={1}>
            Open this page in <b>Safari</b>
          </Step>
          <Step n={2}>
            Tap <b>Share</b> <ShareIcon fontSize="small" />
          </Step>
          <Step n={3}>
            Choose <b>Add to Home Screen</b> <AddBoxIcon fontSize="small" />
          </Step>
        </>
      ) : (
        <>
          <Step n={1}>Open your browser menu (⋮ or ⋯)</Step>
          <Step n={2}>
            Choose <b>Install app</b> or <b>Add to Home screen</b>
          </Step>
        </>
      )}
    </Stack>

    <Button onClick={onClose} variant="contained" fullWidth sx={{ mt: 3, bgcolor: "#ea7070", "&:hover": { bgcolor: "#d85f5f" } }}>
      Got it
    </Button>
  </Dialog>
);

export default InstallAppDialog;
