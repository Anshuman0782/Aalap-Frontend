import React from "react";
import { Box, IconButton, Stack, Typography } from "@mui/material";
import { Download as DownloadIcon, InsertDriveFile as FileIcon } from "@mui/icons-material";
import { attachmentName, downloadFile, fileExtension, formatBytes, openFile } from "../../lib/features";
import { chatTheme } from "../../constants/chatTheme";

const EXT_COLORS = {
  PDF: "#e53935",
  DOC: "#1e88e5", DOCX: "#1e88e5", TXT: "#607d8b", RTF: "#1e88e5",
  XLS: "#43a047", XLSX: "#43a047", CSV: "#43a047",
  PPT: "#fb8c00", PPTX: "#fb8c00",
  ZIP: "#8e24aa", RAR: "#8e24aa", "7Z": "#8e24aa",
  APK: "#3ddc84",
};

// A document row: coloured type badge, file name, size, and a download button.
// Tapping the card opens the file.
const FileCard = ({ attachment, mine, disabled, compact }) => {
  const name = attachmentName(attachment);
  const ext = fileExtension(name) || fileExtension(attachment.url) || "FILE";
  const color = EXT_COLORS[ext] || "#546e7a";
  const meta = [ext, formatBytes(attachment.size)].filter(Boolean).join(" · ");

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.25}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) openFile(attachment.url);
      }}
      sx={{
        cursor: disabled ? "default" : "pointer",
        p: 1,
        borderRadius: "12px",
        color: "inherit",
        bgcolor: mine ? chatTheme.mineCard : chatTheme.theirsCard,
        width: compact ? "100%" : { xs: 240, sm: 280 },
        maxWidth: "100%",
        "&:hover": disabled ? {} : { bgcolor: mine ? "rgba(255,255,255,0.2)" : "#e9e6f5" },
      }}
    >
      <Box
        sx={{
          position: "relative",
          width: 40,
          height: 48,
          flexShrink: 0,
          borderRadius: "8px",
          bgcolor: color,
          color: "white",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          pb: 0.5,
        }}
      >
        <FileIcon sx={{ position: "absolute", top: 4, fontSize: 20, opacity: 0.5 }} />
        <Typography sx={{ fontSize: ext.length > 4 ? 8 : 10, fontWeight: 800, lineHeight: 1 }}>{ext}</Typography>
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: 14,
            fontWeight: 500,
            lineHeight: 1.3,
            wordBreak: "break-word",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {name}
        </Typography>
        <Typography sx={{ fontSize: 12, opacity: 0.7 }}>{meta}</Typography>
      </Box>
      <IconButton
        size="small"
        aria-label={`Download ${name}`}
        onClick={(e) => {
          e.stopPropagation();
          if (!disabled) downloadFile(attachment.url, name);
        }}
        sx={{ border: "1px solid", borderColor: mine ? "rgba(255,255,255,0.35)" : "rgba(30,30,63,0.18)", color: "inherit" }}
      >
        <DownloadIcon fontSize="small" />
      </IconButton>
    </Stack>
  );
};

export default FileCard;
