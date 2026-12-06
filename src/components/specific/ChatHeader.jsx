import { ArrowBack as ArrowBackIcon } from "@mui/icons-material";
import {
  Avatar,
  AvatarGroup,
  Box,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { keyframes } from "@emotion/react";
import React, { memo } from "react";
import { useNavigate } from "react-router-dom";
import { transformImage } from "../../lib/features";

const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.7); }
  70% { box-shadow: 0 0 0 6px rgba(74, 222, 128, 0); }
  100% { box-shadow: 0 0 0 0 rgba(74, 222, 128, 0); }
`;

const ONLINE = "#4ade80";

// Top bar of an open chat: avatar, name and live status.
const ChatHeader = ({ chat, onlineUsers = [], isTyping = false }) => {
  const navigate = useNavigate();

  if (!chat) return null;

  const { name, avatar = [], groupChat, members = [] } = chat;
  const onlineMembers = members.filter((m) => onlineUsers.includes(String(m)));
  const isOnline = !groupChat && onlineMembers.length > 0;

  let status;
  if (isTyping) status = "typing…";
  else if (groupChat)
    status = `${members.length + 1} members${
      onlineMembers.length ? ` · ${onlineMembers.length} online` : ""
    }`;
  else status = isOnline ? "online" : "offline";

  const statusColor = isTyping || isOnline ? ONLINE : "rgba(255,255,255,0.6)";

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.5}
      sx={{
        flexShrink: 0,
        px: { xs: 1, sm: 2 },
        py: 1.25,
        color: "white",
        background:
          "linear-gradient(110deg, #1e1e3f 0%, #2c2c54 45%, #474787 100%)",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 4px 14px rgba(0,0,0,0.25)",
        position: "relative",
        zIndex: 2,
      }}
    >
      <IconButton
        onClick={() => navigate("/")}
        sx={{ color: "white", display: { xs: "inline-flex", sm: "none" } }}
        aria-label="Back to chats"
      >
        <ArrowBackIcon />
      </IconButton>

      {groupChat ? (
        <AvatarGroup
          max={3}
          sx={{
            "& .MuiAvatar-root": {
              width: 40,
              height: 40,
              borderColor: "#2c2c54",
            },
          }}
        >
          {avatar.map((src, i) => (
            <Avatar key={i} src={transformImage(src)} alt={name} />
          ))}
        </AvatarGroup>
      ) : (
        <Box sx={{ position: "relative", flexShrink: 0 }}>
          <Avatar
            src={transformImage(avatar[0])}
            alt={name}
            sx={{
              width: 46,
              height: 46,
              border: "2px solid",
              borderColor: isOnline ? ONLINE : "rgba(255,255,255,0.25)",
              transition: "border-color 0.3s",
            }}
          />
          {isOnline && (
            <Box
              sx={{
                position: "absolute",
                right: 1,
                bottom: 1,
                width: 12,
                height: 12,
                borderRadius: "50%",
                bgcolor: ONLINE,
                border: "2px solid #2c2c54",
                animation: `${pulse} 2s infinite`,
              }}
            />
          )}
        </Box>
      )}

      <Stack sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          noWrap
          sx={{ fontWeight: 600, fontSize: "1.05rem", letterSpacing: 0.2 }}
        >
          {name}
        </Typography>
        <Typography
          variant="caption"
          noWrap
          sx={{
            color: statusColor,
            fontStyle: isTyping ? "italic" : "normal",
            transition: "color 0.3s",
          }}
        >
          {status}
        </Typography>
      </Stack>
    </Stack>
  );
};

export default memo(ChatHeader);
