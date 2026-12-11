import React, { memo } from "react";
import { Link } from "react-router-dom";
import { Avatar, AvatarGroup, Box, Stack, Typography } from "@mui/material";
import {
  AttachFile as AttachIcon,
  Block as BlockIcon,
} from "@mui/icons-material";
import moment from "moment";
import { transformImage } from "../../lib/features";

const ACCENT = "#4ade80";

// WhatsApp-style time label: 14:05 / Yesterday / Mon / 12/03/26
export const formatChatTime = (date) => {
  if (!date) return "";
  const m = moment(date);
  if (m.isSame(moment(), "day")) return m.format("HH:mm");
  if (m.isSame(moment().subtract(1, "day"), "day")) return "Yesterday";
  if (m.isAfter(moment().subtract(6, "days"))) return m.format("ddd");
  return m.format("DD/MM/YY");
};

const Preview = ({ lastMessage, currentUserId, groupChat }) => {
  if (!lastMessage)
    return <span style={{ opacity: 0.7 }}>{groupChat ? "Group created" : "Say hi 👋"}</span>;

  const mine = String(lastMessage.sender) === String(currentUserId);
  const prefix = mine ? "You: " : "";

  if (lastMessage.deleted)
    return (
      <Stack component="span" direction="row" alignItems="center" spacing={0.5} sx={{ fontStyle: "italic" }}>
        <BlockIcon sx={{ fontSize: 15 }} />
        <span>{mine ? "You deleted this message" : "This message was deleted"}</span>
      </Stack>
    );

  if (!lastMessage.content && lastMessage.hasAttachment)
    return (
      <Stack component="span" direction="row" alignItems="center" spacing={0.5}>
        <span>{prefix}</span>
        <AttachIcon sx={{ fontSize: 15, transform: "rotate(30deg)" }} />
        <span>Attachment</span>
      </Stack>
    );

  return (
    <span>
      {prefix}
      {lastMessage.content}
    </span>
  );
};

const ChatItem = ({
  avatar = [],
  name,
  _id,
  groupChat = false,
  sameSender,
  newMessageAlert,
  lastMessage,
  lastActivity,
  currentUserId,
  handleDeleteChat,
}) => {
  const unread = newMessageAlert?.count || 0;

  return (
    <Link
      to={`/chat/${_id}`}
      onContextMenu={(e) => {
        e.preventDefault();
        handleDeleteChat?.(e, _id, groupChat);
      }}
      style={{ textDecoration: "none", color: "inherit" }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{
          px: 1.5,
          py: 1.25,
          mx: 0.75,
          my: 0.25,
          borderRadius: "14px",
          bgcolor: sameSender ? "rgba(255,255,255,0.16)" : "transparent",
          transition: "background-color 0.15s",
          "&:hover": { bgcolor: sameSender ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.08)" },
          "&:active": { bgcolor: "rgba(255,255,255,0.14)" },
        }}
      >
        {groupChat && avatar.length > 1 ? (
          <AvatarGroup
            max={2}
            spacing={20}
            sx={{
              flexShrink: 0,
              width: 52,
              justifyContent: "flex-end",
              "& .MuiAvatar-root": { width: 36, height: 36, borderColor: "#2c2c54", fontSize: 14 },
            }}
          >
            {avatar.map((src, i) => (
              <Avatar key={i} src={transformImage(src)} />
            ))}
          </AvatarGroup>
        ) : (
          <Avatar
            src={transformImage(avatar[0])}
            alt={name}
            sx={{ width: 52, height: 52, flexShrink: 0, border: "2px solid rgba(255,255,255,0.15)" }}
          >
            {name?.[0]}
          </Avatar>
        )}

        <Box sx={{ flex: 1, minWidth: 0, borderBottom: "1px solid rgba(255,255,255,0.06)", pb: 1.25, mb: -1.25 }}>
          <Stack direction="row" alignItems="baseline" spacing={1}>
            <Typography noWrap sx={{ flex: 1, fontWeight: 600, fontSize: "1rem", color: "white" }}>
              {name}
            </Typography>
            <Typography
              variant="caption"
              sx={{ flexShrink: 0, color: unread ? ACCENT : "rgba(255,255,255,0.55)", fontWeight: unread ? 700 : 400 }}
            >
              {formatChatTime(lastMessage?.createdAt || lastActivity)}
            </Typography>
          </Stack>

          <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.25 }}>
            <Typography
              component="div"
              noWrap
              sx={{
                flex: 1,
                minWidth: 0,
                fontSize: "0.875rem",
                color: unread ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.6)",
                fontWeight: unread ? 600 : 400,
                "& > *": { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
              }}
            >
              <Preview lastMessage={lastMessage} currentUserId={currentUserId} groupChat={groupChat} />
            </Typography>
            {unread > 0 && (
              <Box
                sx={{
                  flexShrink: 0,
                  minWidth: 22,
                  height: 22,
                  px: 0.75,
                  borderRadius: "11px",
                  bgcolor: ACCENT,
                  color: "#14142b",
                  fontSize: 12,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {unread > 99 ? "99+" : unread}
              </Box>
            )}
          </Stack>
        </Box>
      </Stack>
    </Link>
  );
};

export default memo(ChatItem);
