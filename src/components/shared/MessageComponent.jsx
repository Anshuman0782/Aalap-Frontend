import { Box, Checkbox, IconButton, Typography } from "@mui/material";
import {
  Block as BlockIcon,
  KeyboardArrowDown as ArrowDownIcon,
  Reply as ReplyIcon,
} from "@mui/icons-material";
import React, { memo, useRef, useState } from "react";
import moment from "moment";
import { motion } from "framer-motion";
import { attachmentKind } from "../../lib/features";
import { chatTheme, nameColor } from "../../constants/chatTheme";
import MessageAttachments from "./RenderAttachment";
import Linkify, { findLinks } from "./Linkify";
import LinkPreview from "./LinkPreview";
import ReplyQuote from "./ReplyQuote";
import ChatAvatar from "./ChatAvatar";

// Only real saved messages (Mongo ObjectId) can be selected/deleted/replied to.
// System alerts like "Welcome to group" have no real id.
const isRealMessage = (id) => /^[a-f\d]{24}$/i.test(String(id || ""));

const LONG_PRESS_MS = 500;
const SWIPE_TRIGGER = 56; // px to the right that starts a reply
const SWIPE_MAX = 76;

const MessageComponent = ({
  message,
  user,
  selectionMode = false,
  selected = false,
  onToggleSelect,
  onOpenMenu,
  onReply,
  onJumpTo,
  highlighted = false,
  showName = false,
  showAvatar = false, // group chats: keep a column for the sender photo

  firstInGroup = true,
}) => {
  const {
    _id,
    sender,
    content,
    attachments = [],
    createdAt,
    deletedForEveryone,
    replyTo,
  } = message;
  const mine = String(sender?._id) === String(user?._id);
  const actionable = isRealMessage(_id) && !!onOpenMenu;
  const canReply = isRealMessage(_id) && !deletedForEveryone && !!onReply;

  const pressTimer = useRef(null);
  const touch = useRef(null);
  const [swipe, setSwipe] = useState(0);

  const handleClick = (e) => {
    if (!actionable || !selectionMode) return;
    e.preventDefault();
    onToggleSelect(message);
  };

  const handleContextMenu = (e) => {
    if (!actionable) return;
    e.preventDefault();
    if (selectionMode) onToggleSelect(message);
    else onOpenMenu({ top: e.clientY, left: e.clientX }, message);
  };

  // Touch: long press selects; swipe right replies
  const onTouchStart = (e) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY, swiping: false };
    if (actionable && !selectionMode)
      pressTimer.current = setTimeout(() => onToggleSelect(message), LONG_PRESS_MS);
  };
  const onTouchMove = (e) => {
    clearTimeout(pressTimer.current);
    if (!touch.current || !canReply || selectionMode) return;
    const t = e.touches[0];
    const dx = t.clientX - touch.current.x;
    const dy = Math.abs(t.clientY - touch.current.y);
    if (!touch.current.swiping && dy > 12) {
      touch.current = null; // vertical scroll, not a swipe
      return;
    }
    if (dx > 8) touch.current.swiping = true;
    if (touch.current.swiping) setSwipe(Math.max(0, Math.min(dx, SWIPE_MAX)));
  };
  const onTouchEnd = () => {
    clearTimeout(pressTimer.current);
    if (swipe >= SWIPE_TRIGGER) {
      onReply(message);
      navigator.vibrate?.(15);
    }
    touch.current = null;
    setSwipe(0);
  };

  const openMenuFromArrow = (e) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    onOpenMenu({ top: rect.bottom, left: rect.left }, message);
  };

  const hasFiles = attachments.length > 0 && !deletedForEveryone;
  const visualOnly =
    hasFiles &&
    !content &&
    !replyTo &&
    attachments.every((a) => ["image", "video"].includes(attachmentKind(a)));
  const firstLink = content ? findLinks(content)[0] : null;
  const time = moment(createdAt).format("HH:mm");

  const bg = mine ? chatTheme.mine : chatTheme.theirs;
  const color = mine ? chatTheme.mineText : chatTheme.theirsText;
  const metaColor = visualOnly ? "white" : mine ? chatTheme.mineMeta : chatTheme.theirsMeta;
  const R = chatTheme.radius;
  const r = chatTheme.cornerRadius;

  const timeLabel = <span style={{ fontSize: 11, whiteSpace: "nowrap", lineHeight: 1 }}>{time}</span>;

  return (
    <Box
      id={isRealMessage(_id) ? `msg-${_id}` : undefined}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
      sx={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        width: "100%",
        flexShrink: 0,
        mt: firstInGroup ? 1.25 : 0.375,
        px: { xs: 1.25, sm: 2.5 },
        py: selectionMode || highlighted ? 0.25 : 0,
        bgcolor: selected || highlighted ? chatTheme.selection : "transparent",
        cursor: selectionMode && actionable ? "pointer" : "default",
        transition: "background-color 0.4s",
        "&:hover .msg-tools": { opacity: 1 },
      }}
    >
      {/* Reply arrow that appears while swiping */}
      {swipe > 0 && (
        <Box
          sx={{
            position: "absolute",
            left: 8,
            top: "50%",
            transform: `translateY(-50%) scale(${0.6 + (0.4 * swipe) / SWIPE_MAX})`,
            width: 30,
            height: 30,
            borderRadius: "50%",
            bgcolor: swipe >= SWIPE_TRIGGER ? chatTheme.accent : "rgba(59,59,114,0.15)",
            color: swipe >= SWIPE_TRIGGER ? "white" : chatTheme.indigo,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ReplyIcon sx={{ fontSize: 18 }} />
        </Box>
      )}

      {selectionMode && (
        <Checkbox
          size="small"
          checked={selected}
          disabled={!actionable}
          sx={{
            p: 0.5,
            mr: 1,
            visibility: actionable ? "visible" : "hidden",
            "&.Mui-checked": { color: chatTheme.indigo },
          }}
        />
      )}

      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          flexDirection: mine ? "row-reverse" : "row",
          minWidth: 0,
          transform: swipe ? `translateX(${swipe}px)` : "none",
          transition: swipe ? "none" : "transform 0.2s",
        }}
      >
        {showAvatar && !mine && (
          <Box sx={{ alignSelf: "flex-start", width: 30, flexShrink: 0, mr: 0.25 }}>
            {firstInGroup && (
              <ChatAvatar
                src={typeof sender?.avatar === "string" ? sender.avatar : sender?.avatar?.url}
                name={sender?.name}
                size={30}
                sx={{ bgcolor: nameColor(sender?._id), color: "white", boxShadow: "0 1px 3px rgba(30,30,63,0.2)" }}
              />
            )}
          </Box>
        )}
        <motion.div
          initial={{ opacity: 0, y: 6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.18 }}
          style={{
            position: "relative",
            background: bg,
            color,
            borderRadius: R,
            borderTopRightRadius: mine && !firstInGroup ? r : R,
            borderBottomRightRadius: mine ? r : R,
            borderTopLeftRadius: !mine && !firstInGroup ? r : R,
            borderBottomLeftRadius: !mine ? r : R,
            padding: hasFiles ? 4 : "7px 12px 8px 12px",
            maxWidth: "min(82%, 520px)",
            minWidth: 64,
            boxShadow: mine
              ? "0 2px 8px rgba(59,59,114,0.25)"
              : "0 1px 3px rgba(30,30,63,0.1)",
            fontSize: "14.5px",
            overflowWrap: "anywhere",
            userSelect: selectionMode ? "none" : "text",
          }}
        >
          {actionable && !selectionMode && (
            <IconButton
              className="msg-tools"
              size="small"
              onClick={openMenuFromArrow}
              aria-label="Message options"
              sx={{
                position: "absolute",
                zIndex: 2,
                top: 3,
                right: 3,
                p: "1px",
                color: visualOnly || mine ? "white" : chatTheme.theirsMeta,
                bgcolor: visualOnly ? "rgba(0,0,0,0.35)" : mine ? chatTheme.mineSolid : chatTheme.theirs,
                "&:hover": { bgcolor: visualOnly ? "rgba(0,0,0,0.5)" : mine ? chatTheme.indigo : chatTheme.theirsCard },
                // Phones use long-press and swipe instead; desktop shows it on hover
                display: { xs: "none", md: "inline-flex" },
                opacity: 0,
                transition: "opacity 0.15s",
              }}
            >
              <ArrowDownIcon fontSize="small" />
            </IconButton>
          )}

          {showName && (
            <Typography
              sx={{
                color: nameColor(sender?._id),
                fontWeight: 700,
                fontSize: 12.5,
                px: hasFiles ? "8px" : 0,
                pt: hasFiles ? "4px" : 0,
                pb: 0.25,
              }}
            >
              {sender?.name}
            </Typography>
          )}

          {replyTo && !deletedForEveryone && (
            <Box sx={{ mb: 0.5, mx: hasFiles ? 0 : -0.5, mt: hasFiles ? 0 : 0.25 }}>
              <ReplyQuote
                reply={replyTo}
                mine={mine}
                myId={user?._id}
                onClick={!selectionMode && onJumpTo ? () => onJumpTo(replyTo._id) : undefined}
              />
            </Box>
          )}

          {deletedForEveryone ? (
            <Typography
              component="div"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                fontStyle: "italic",
                fontSize: 14,
                opacity: 0.75,
                pr: 5.5,
              }}
            >
              <BlockIcon sx={{ fontSize: 16 }} />
              {mine ? "You deleted this message" : "This message was deleted"}
            </Typography>
          ) : (
            <>
              {hasFiles && (
                <MessageAttachments
                  attachments={attachments}
                  mine={mine}
                  disabled={selectionMode}
                  createdAt={createdAt}
                  meta={visualOnly ? timeLabel : null}
                />
              )}

              {content && (
                <Box sx={{ px: hasFiles ? "8px" : 0, pt: hasFiles ? 0.5 : 0 }}>
                  {firstLink && <LinkPreview url={firstLink} mine={mine} disabled={selectionMode} />}
                  <Typography component="div" sx={{ fontSize: "14.5px", lineHeight: 1.45, whiteSpace: "pre-wrap" }}>
                    <Linkify
                      text={content}
                      linkColor={mine ? chatTheme.mineLink : chatTheme.theirsLink}
                      onLinkClick={(e) => selectionMode && e.preventDefault()}
                    />
                    {/* room for the time so it sits on the last line */}
                    <span style={{ display: "inline-block", width: 40 }} />
                  </Typography>
                </Box>
              )}
            </>
          )}

          {!visualOnly && (
            <Box
              sx={{
                color: metaColor,
                ...(hasFiles && !content
                  ? { textAlign: "right", px: "8px", pb: "3px", pt: "3px" }
                  : { position: "absolute", right: 12, bottom: hasFiles ? 7 : 6 }),
              }}
            >
              {timeLabel}
            </Box>
          )}
        </motion.div>

        {/* Quick reply button on desktop hover */}
        {canReply && !selectionMode && (
          <IconButton
            className="msg-tools"
            size="small"
            aria-label="Reply"
            onClick={(e) => {
              e.stopPropagation();
              onReply(message);
            }}
            sx={{
              display: { xs: "none", md: "inline-flex" },
              opacity: 0,
              transition: "opacity 0.15s",
              color: chatTheme.indigo,
              bgcolor: "rgba(255,255,255,0.85)",
              boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
              "&:hover": { bgcolor: "white" },
            }}
          >
            <ReplyIcon fontSize="small" />
          </IconButton>
        )}
      </Box>
    </Box>
  );
};

export { isRealMessage };
export default memo(MessageComponent);
