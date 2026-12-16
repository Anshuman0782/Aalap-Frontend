import React from "react";
import { Box, Typography } from "@mui/material";
import { Link as LinkIcon } from "@mui/icons-material";
import { useLinkPreviewQuery } from "../../redux/api/api";
import { chatTheme } from "../../constants/chatTheme";

// Preview card shown above a message that contains a link.
const LinkPreview = ({ url, mine, disabled }) => {
  const { data } = useLinkPreviewQuery(url);
  if (!data || (!data.title && !data.description)) return null;

  return (
    <Box
      component="a"
      href={data.url || url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        if (disabled) e.preventDefault();
        e.stopPropagation();
      }}
      sx={{
        display: "block",
        textDecoration: "none",
        color: "inherit",
        bgcolor: mine ? chatTheme.mineCard : chatTheme.theirsCard,
        borderRadius: "12px",
        overflow: "hidden",
        mb: 0.5,
        mx: -0.5,
        mt: 0.25,
      }}
    >
      {data.image && (
        <Box
          component="img"
          src={data.image}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => (e.currentTarget.style.display = "none")}
          sx={{ display: "block", width: "100%", maxHeight: 160, objectFit: "cover" }}
        />
      )}
      <Box sx={{ px: 1.25, py: 0.75 }}>
        {data.title && (
          <Typography
            sx={{
              fontSize: 14,
              fontWeight: 600,
              lineHeight: 1.3,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {data.title}
          </Typography>
        )}
        {data.description && (
          <Typography
            sx={{
              fontSize: 12.5,
              opacity: 0.75,
              mt: 0.25,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {data.description}
          </Typography>
        )}
        <Typography sx={{ fontSize: 12, opacity: 0.75, mt: 0.25, display: "flex", alignItems: "center", gap: 0.5 }}>
          <LinkIcon sx={{ fontSize: 14 }} />
          {data.siteName}
        </Typography>
      </Box>
    </Box>
  );
};

export default LinkPreview;
