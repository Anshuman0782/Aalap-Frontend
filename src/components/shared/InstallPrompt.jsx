import React, { useState } from "react";
import { Avatar, Button, IconButton, Paper, Slide, Stack, Typography } from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import useInstallApp from "../../hooks/useInstallApp";
import InstallAppDialog from "../dialogs/InstallAppDialog";

const DISMISS_KEY = "aalap-install-dismissed";
const DISMISS_DAYS = 7;

const recentlyDismissed = () => {
  const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
  return Date.now() - at < DISMISS_DAYS * 864e5;
};

// Small card at the bottom of the screen inviting people to install the app.
const InstallPrompt = () => {
  const { available, canInstall, needsManual, install } = useInstallApp();
  const [hidden, setHidden] = useState(recentlyDismissed);
  const [help, setHelp] = useState(false);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setHidden(true);
  };

  const onInstall = async () => {
    if (canInstall) {
      const outcome = await install();
      if (outcome === "dismissed") dismiss();
    } else setHelp(true);
  };

  return (
    <>
      <Slide direction="up" in={available && !hidden} mountOnEnter unmountOnExit>
        <Paper
          elevation={8}
          sx={{
            position: "fixed",
            zIndex: 1300,
            left: { xs: 12, sm: "auto" },
            right: 12,
            bottom: "calc(12px + env(safe-area-inset-bottom))",
            width: { sm: 360 },
            p: 1.5,
            borderRadius: "16px",
            color: "white",
            background: "linear-gradient(135deg, #2c2c54, #3b3b72)",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Avatar src="/icons/icon-192.png" variant="rounded" sx={{ width: 44, height: 44, borderRadius: "12px" }} />
            <Stack sx={{ flex: 1, minWidth: 0 }}>
              <Typography fontWeight={700} noWrap>
                Install Aalap
              </Typography>
              <Typography variant="caption" noWrap sx={{ opacity: 0.75 }}>
                Open it like an app
              </Typography>
            </Stack>
            <Button
              size="small"
              variant="contained"
              onClick={onInstall}
              sx={{ bgcolor: "#4ade80", color: "#14142b", fontWeight: 700, "&:hover": { bgcolor: "#22c55e" } }}
            >
              Install
            </Button>
            <IconButton size="small" onClick={dismiss} sx={{ color: "rgba(255,255,255,0.7)" }} aria-label="Not now">
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Paper>
      </Slide>
      <InstallAppDialog open={help} onClose={() => setHelp(false)} ios={needsManual} />
    </>
  );
};

export default InstallPrompt;
