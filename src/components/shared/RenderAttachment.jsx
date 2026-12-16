import React, { useState } from "react";
import { Box, Stack } from "@mui/material";
import { PlayArrow as PlayIcon, Headphones as AudioIcon } from "@mui/icons-material";
import { attachmentKind, transformImage } from "../../lib/features";
import FileCard from "./FileCard";
import { chatTheme } from "../../constants/chatTheme";
import MediaViewer from "./MediaViewer";

const isCloudinary = (url = "") => url.includes("res.cloudinary.com") && url.includes("/upload/");

// Poster frame for a Cloudinary video (falls back to the video's first frame).
const videoPoster = (url) =>
  isCloudinary(url) ? url.replace("/upload/", "/upload/so_1,w_600,c_limit/").replace(/\.[a-z0-9]+$/i, ".jpg") : undefined;

const Tile = ({ item, onOpen, height, overlay, children }) => {
  const kind = attachmentKind(item);
  return (
    <Box
      onClick={onOpen}
      sx={{
        position: "relative",
        height,
        borderRadius: "14px",
        overflow: "hidden",
        bgcolor: "rgba(0,0,0,0.08)",
        cursor: "pointer",
      }}
    >
      {kind === "video" ? (
        <video
          src={item.url}
          poster={videoPoster(item.url)}
          preload={videoPoster(item.url) ? "none" : "metadata"}
          muted
          playsInline
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      ) : (
        <img
          src={transformImage(item.url, 640)}
          alt={item.name || "Photo"}
          loading="lazy"
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      )}
      {kind === "video" && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              bgcolor: "rgba(0,0,0,0.55)",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <PlayIcon sx={{ fontSize: 34 }} />
          </Box>
        </Box>
      )}
      {overlay}
      {children}
    </Box>
  );
};

// Everything attached to one message: a photo/video album, audio players and
// document cards. `meta` (the time) is drawn over the last photo when the
// message has no text.
const MessageAttachments = ({ attachments = [], mine, disabled, meta, createdAt }) => {
  const [viewer, setViewer] = useState(-1);
  const withTime = attachments.map((a) => ({ ...a, createdAt }));
  const visual = withTime.filter((a) => ["image", "video"].includes(attachmentKind(a)));
  const audio = withTime.filter((a) => attachmentKind(a) === "audio");
  const files = withTime.filter((a) => attachmentKind(a) === "file");

  const open = (i) => (e) => {
    e.stopPropagation();
    if (!disabled) setViewer(i);
  };

  const timeOverlay = meta && (
    <Box
      sx={{
        position: "absolute",
        right: 0,
        bottom: 0,
        left: 0,
        height: 40,
        background: "linear-gradient(transparent, rgba(0,0,0,0.45))",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "flex-end",
        px: 1,
        pb: 0.5,
        color: "white",
        pointerEvents: "none",
      }}
    >
      {meta}
    </Box>
  );

  const album = (() => {
    if (!visual.length) return null;
    const width = { xs: "min(68vw, 280px)", sm: 300 };
    if (visual.length === 1)
      return (
        <Box sx={{ width }}>
          <Tile item={visual[0]} onOpen={open(0)} height={{ xs: 260, sm: 320 }} overlay={timeOverlay} />
        </Box>
      );
    const shown = visual.slice(0, 4);
    const extra = visual.length - shown.length;
    return (
      <Box sx={{ width, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px" }}>
        {shown.map((item, i) => {
          const isLast = i === shown.length - 1;
          const spanFull = shown.length === 3 && i === 2;
          return (
            <Box key={i} sx={{ gridColumn: spanFull ? "span 2" : "auto" }}>
              <Tile
                item={item}
                onOpen={open(i)}
                height={{ xs: spanFull ? 150 : 135, sm: spanFull ? 170 : 148 }}
                overlay={isLast && !extra ? timeOverlay : null}
              >
                {isLast && extra > 0 && (
                  <Box
                    sx={{
                      position: "absolute",
                      inset: 0,
                      bgcolor: "rgba(0,0,0,0.5)",
                      color: "white",
                      fontSize: 28,
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    +{extra}
                  </Box>
                )}
              </Tile>
            </Box>
          );
        })}
      </Box>
    );
  })();

  return (
    <Stack spacing={0.5}>
      {album}
      {audio.map((a, i) => (
        <Stack
          key={`a${i}`}
          direction="row"
          alignItems="center"
          spacing={1}
          onClick={(e) => e.stopPropagation()}
          sx={{ width: { xs: 250, sm: 290 }, maxWidth: "100%", p: 0.75, borderRadius: "12px", bgcolor: mine ? chatTheme.mineCard : chatTheme.theirsCard }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              flexShrink: 0,
              borderRadius: "50%",
              bgcolor: chatTheme.accent,
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AudioIcon fontSize="small" />
          </Box>
          <audio src={a.url} controls preload="none" style={{ width: "100%", height: 36, minWidth: 0 }} />
        </Stack>
      ))}
      {files.map((f, i) => (
        <FileCard key={`f${i}`} attachment={f} mine={mine} disabled={disabled} />
      ))}

      <MediaViewer items={visual} index={Math.max(viewer, 0)} open={viewer >= 0} onClose={() => setViewer(-1)} />
    </Stack>
  );
};

export default MessageAttachments;
