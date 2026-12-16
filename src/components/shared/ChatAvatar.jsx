import React from "react";
import { Avatar } from "@mui/material";
import { Groups as GroupsIcon } from "@mui/icons-material";
import { transformImage } from "../../lib/features";

// One picture per chat. Groups without a picture get the Aalap group icon.
const ChatAvatar = ({ src, name, group = false, size = 48, sx = {}, ...rest }) => {
  const url = src ? transformImage(src, Math.max(96, size * 2)) : undefined;
  return (
    <Avatar
      src={url}
      alt={name}
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        fontSize: size * 0.4,
        fontWeight: 600,
        ...(group && !src
          ? { background: "linear-gradient(135deg, #ea7070 0%, #5a4a9c 100%)", color: "white" }
          : {}),
        ...sx,
      }}
      {...rest}
    >
      {group && !src ? <GroupsIcon sx={{ fontSize: size * 0.55 }} /> : name?.[0]?.toUpperCase()}
    </Avatar>
  );
};

export default ChatAvatar;
