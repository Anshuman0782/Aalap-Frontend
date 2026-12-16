import React from "react";
import { Box, Typography } from "@mui/material";
import {
  Image as ImageIcon,
  Videocam as VideoIcon,
  Headphones as AudioIcon,
  InsertDriveFile as FileIcon,
} from "@mui/icons-material";
import { attachmentKind, attachmentName, transformImage } from "../../lib/features";
import { chatTheme, nameColor } from "../../constants/chatTheme";

const KIND = {
  image: { icon: ImageIcon, label: "Photo" },
  video: { icon: VideoIcon, label: "Video" },
  audio: { icon: AudioIcon, label: "Audio" },
  file: { icon: FileIcon, label: "Document" },
};

// Short summary of a message for reply previews ("Photo", text, "Document name.pdf"...)
export const ReplySummary = ({ reply }) => {
  if (reply.deleted) return <i>This message was deleted</i>;
  if (reply.content) return <>{reply.content}</>;
  if (reply.attachment) {
    const k = KIND[attachmentKind(reply.attachment)] || KIND.file;
    const Icon = k.icon;
    return (
      <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
        <Icon sx={{ fontSize: 15 }} />
        {k.label === "Document" ? attachmentName(reply.attachment) : k.label}
      </Box>
    );
  }
  return null;
};

// The quoted message shown inside a reply bubble and above the message box.
const ReplyQuote = ({ reply, mine, myId, onClick, inComposer }) => {
  if (!reply) return null;
  const fromMe = String(reply.sender?._id) === String(myId);
  const who = fromMe ? "You" : reply.sender?.name || "Someone";
  const color = mine ? "#ffd6d6" : nameColor(reply.sender?._id);
  const thumb =
    reply.attachment && attachmentKind(reply.attachment) === "image" && !reply.deleted
      ? transformImage(reply.attachment.url, 120)
      : null;

  return (
    <Box
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      sx={{
        display: "flex",
        alignItems: "stretch",
        gap: 1,
        minWidth: 0,
        borderRadius: "10px",
        overflow: "hidden",
        cursor: onClick ? "pointer" : "default",
        bgcolor: inComposer ? chatTheme.wallpaper : mine ? "rgba(255,255,255,0.14)" : chatTheme.theirsCard,
        borderLeft: `4px solid ${inComposer ? chatTheme.accent : color}`,
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0, py: 0.6, pl: 1, pr: thumb ? 0 : 1 }}>
        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: inComposer ? chatTheme.accent : color, lineHeight: 1.3 }}>
          {who}
        </Typography>
        <Typography
          component="div"
          sx={{
            fontSize: 13,
            lineHeight: 1.35,
            opacity: 0.85,
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            wordBreak: "break-word",
          }}
        >
          <ReplySummary reply={reply} />
        </Typography>
      </Box>
      {thumb && (
        <Box component="img" src={thumb} alt="" sx={{ width: 48, height: 48, objectFit: "cover", flexShrink: 0, alignSelf: "center" }} />
      )}
    </Box>
  );
};

export default ReplyQuote;
