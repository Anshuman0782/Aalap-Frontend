import {
  ArrowBack as ArrowBackIcon,
  Call as CallIcon,
  Videocam as VideocamIcon,
} from "@mui/icons-material";
import {
  Avatar,
  AvatarGroup,
  Box,
  IconButton,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import toast from "react-hot-toast";
import { useCall } from "../../context/CallContext";
import { keyframes } from "@emotion/react";
import React, { memo, useState } from "react";
import ChatInfoDrawer from "./ChatInfoDrawer";
import ChatAvatar from "../shared/ChatAvatar";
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
  const callApi = useCall();
  const [infoOpen, setInfoOpen] = useState(false);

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

  const startCall = (type) => {
    setInfoOpen(false);
    if (!isOnline) return toast.error(`${name} is offline right now`);
    callApi?.startCall(
      { _id: String(members[0]), name, avatar: avatar[0] },
      type,
      chat._id
    );
  };

  const isDesktop = useMediaQuery("(min-width:900px)");
  const avatarSize = isDesktop ? 38 : 44;

  const callButtonSx = {
    width: { xs: 40, md: 36 },
    height: { xs: 40, md: 36 },
    color: "white",
    bgcolor: "rgba(255,255,255,0.08)",
    "&:hover": { bgcolor: "rgba(255,255,255,0.18)" },
    "&.Mui-disabled": { color: "rgba(255,255,255,0.3)" },
  };

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.5}
      sx={{
        flexShrink: 0,
        px: { xs: 1, sm: 2 },
        py: { xs: 1, md: 0.6 },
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

      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        role="button"
        tabIndex={0}
        aria-label={`Open ${name} details`}
        onClick={() => setInfoOpen(true)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setInfoOpen(true)}
        sx={{
          flex: 1,
          minWidth: 0,
          cursor: "pointer",
          borderRadius: "12px",
          py: 0.25,
          pr: 1,
          "&:hover": { bgcolor: "rgba(255,255,255,0.05)" },
        }}
      >
      {groupChat ? (
          <ChatAvatar src={avatar[0]} name={name} group size={avatarSize} sx={{ border: "2px solid rgba(255,255,255,0.25)" }} />
        ) : (
          <Box sx={{ position: "relative", flexShrink: 0 }}>
            <Avatar
              src={transformImage(avatar[0])}
              alt={name}
              sx={{
                width: avatarSize,
                height: avatarSize,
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
            sx={{ fontWeight: 600, fontSize: { xs: "1.05rem", md: "0.98rem" }, letterSpacing: 0.2, lineHeight: 1.3 }}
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

      {/* Calls: one-to-one chats only */}
      {!groupChat && callApi && (
        <Stack direction="row" spacing={1}>
          <Tooltip title="Voice call">
            <span>
              <IconButton
                onClick={() => startCall("audio")}
                disabled={callApi.inCall}
                sx={callButtonSx}
                aria-label="Voice call"
              >
                <CallIcon />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="Video call">
            <span>
              <IconButton
                onClick={() => startCall("video")}
                disabled={callApi.inCall}
                sx={callButtonSx}
                aria-label="Video call"
              >
                <VideocamIcon />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      )}
      <ChatInfoDrawer
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        chatId={chat._id}
        isOnline={isOnline}
        onCall={callApi ? startCall : null}
        callDisabled={!!callApi?.inCall}
      />
    </Stack>
  );
};

export default memo(ChatHeader);
