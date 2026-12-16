import React, { useEffect, useState } from "react";
import { Box, Dialog, IconButton, Stack, Typography } from "@mui/material";
import {
  ArrowBack as BackIcon,
  ChevronLeft as PrevIcon,
  ChevronRight as NextIcon,
  Download as DownloadIcon,
  OpenInNew as OpenIcon,
} from "@mui/icons-material";
import moment from "moment";
import { attachmentKind, attachmentName, downloadFile, openFile, transformImage } from "../../lib/features";

// Full-screen photo/video viewer with swipe-free arrows, download and open.
const MediaViewer = ({ items = [], index = 0, open, onClose, title }) => {
  const [i, setI] = useState(index);
  useEffect(() => setI(index), [index, open]);

  const item = items[i];
  const hasPrev = i > 0;
  const hasNext = i < items.length - 1;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "ArrowLeft" && hasPrev) setI((n) => n - 1);
      if (e.key === "ArrowRight" && hasNext) setI((n) => n + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, hasPrev, hasNext]);

  if (!item) return null;
  const kind = attachmentKind(item);

  const navBtn = {
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    color: "white",
    bgcolor: "rgba(0,0,0,0.45)",
    "&:hover": { bgcolor: "rgba(0,0,0,0.65)" },
  };

  return (
    <Dialog fullScreen open={open} onClose={onClose} PaperProps={{ sx: { bgcolor: "#12122a", color: "white" } }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 1, py: 1, bgcolor: "rgba(0,0,0,0.35)" }}>
        <IconButton onClick={onClose} sx={{ color: "white" }} aria-label="Close">
          <BackIcon />
        </IconButton>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography noWrap fontWeight={600}>
            {title || attachmentName(item)}
          </Typography>
          {item.createdAt && (
            <Typography variant="caption" sx={{ opacity: 0.7 }}>
              {moment(item.createdAt).format("D MMM YYYY, HH:mm")}
              {items.length > 1 ? `  ·  ${i + 1} of ${items.length}` : ""}
            </Typography>
          )}
        </Box>
        <IconButton onClick={() => openFile(item.url)} sx={{ color: "white" }} aria-label="Open original">
          <OpenIcon />
        </IconButton>
        <IconButton
          onClick={() => downloadFile(item.url, attachmentName(item))}
          sx={{ color: "white" }}
          aria-label="Download"
        >
          <DownloadIcon />
        </IconButton>
      </Stack>

      <Box
        sx={{ position: "relative", flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center", p: { xs: 0, sm: 2 } }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        {kind === "video" ? (
          <video
            key={item.url}
            src={item.url}
            controls
            autoPlay
            playsInline
            style={{ maxWidth: "100%", maxHeight: "100%" }}
          />
        ) : (
          <img
            key={item.url}
            src={transformImage(item.url, 1600)}
            alt={attachmentName(item)}
            style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
          />
        )}

        {hasPrev && (
          <IconButton sx={{ ...navBtn, left: 8 }} onClick={() => setI(i - 1)} aria-label="Previous">
            <PrevIcon fontSize="large" />
          </IconButton>
        )}
        {hasNext && (
          <IconButton sx={{ ...navBtn, right: 8 }} onClick={() => setI(i + 1)} aria-label="Next">
            <NextIcon fontSize="large" />
          </IconButton>
        )}
      </Box>
    </Dialog>
  );
};

export default MediaViewer;
