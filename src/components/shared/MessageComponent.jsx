import { Box, Checkbox, IconButton, Typography } from "@mui/material";
import {
  Block as BlockIcon,
  KeyboardArrowDown as ArrowDownIcon,
} from "@mui/icons-material";
import React, { memo, useRef } from "react";
import { liteBlue } from "../../constants/color";
import moment from "moment";
import { attachmentKind } from "../../lib/features";
import MessageAttachments from "./RenderAttachment";
import Linkify, { findLinks } from "./Linkify";
import LinkPreview from "./LinkPreview";
import { motion } from "framer-motion";

// Only real saved messages (Mongo ObjectId) can be selected/deleted.
// System alerts like "Welcome to group" have no real id.
const isRealMessage = (id) => /^[a-f\d]{24}$/i.test(String(id || ""));

const LONG_PRESS_MS = 500;

const MessageComponent = ({
  message,
  user,
  selectionMode = false,
  selected = false,
  onToggleSelect,
  onOpenMenu,
  showName = false,
  firstInGroup = true,
}) => {
  const {
    _id,
    sender,
    content,
    attachments = [],
    createdAt,
    deletedForEveryone,
  } = message;
  const sameSender = sender?._id === user?._id;
  const actionable = isRealMessage(_id) && !!onOpenMenu;

  const pressTimer = useRef(null);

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

  // Long press on phones starts selection, like WhatsApp
  const startPress = () => {
    if (!actionable || selectionMode) return;
    pressTimer.current = setTimeout(() => onToggleSelect(message), LONG_PRESS_MS);
  };
  const cancelPress = () => clearTimeout(pressTimer.current);

  const openMenuFromArrow = (e) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    onOpenMenu({ top: rect.bottom, left: rect.left }, message);
  };

  const visualOnly =
    !deletedForEveryone &&
    !content &&
    attachments.length > 0 &&
    attachments.every((a) => ["image", "video"].includes(attachmentKind(a)));
  const firstLink = content ? findLinks(content)[0] : null;
  const time = moment(createdAt).format("HH:mm");
  const bubbleColor = sameSender ? "#d9fdd3" : "#ffffff";

  const timeLabel = (
    <span style={{ fontSize: 11, whiteSpace: "nowrap", lineHeight: 1 }}>{time}</span>
  );

  return (
    <Box
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onTouchStart={startPress}
      onTouchEnd={cancelPress}
      onTouchMove={cancelPress}
      sx={{
        display: "flex",
        alignItems: "center",
        width: "100%",
        flexShrink: 0,
        mt: firstInGroup ? 1 : 0.25,
        px: { xs: 1, sm: 2 },
        py: selectionMode ? 0.25 : 0,
        bgcolor: selected ? "rgba(37, 211, 102, 0.18)" : "transparent",
        cursor: selectionMode && actionable ? "pointer" : "default",
        transition: "background-color 0.15s",
        "&:hover .msg-arrow": { opacity: 1 },
      }}
    >
      {selectionMode && (
        <Checkbox
          size="small"
          checked={selected}
          disabled={!actionable}
          sx={{ p: 0.5, mr: 1, visibility: actionable ? "visible" : "hidden" }}
        />
      )}

      <Box
        sx={{
          flex: 1,
          display: "flex",
          justifyContent: sameSender ? "flex-end" : "flex-start",
          minWidth: 0,
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          style={{
            position: "relative",
            backgroundColor: bubbleColor,
            color: "#111b21",
            borderRadius: "8px",
            borderTopRightRadius: sameSender && firstInGroup ? 0 : 8,
            borderTopLeftRadius: !sameSender && firstInGroup ? 0 : 8,
            padding: attachments.length && !deletedForEveryone ? "3px" : "6px 8px 8px 9px",
            maxWidth: "min(85%, 520px)",
            minWidth: 70,
            boxShadow: "0 1px 0.5px rgba(11,20,26,0.13)",
            fontSize: "14.2px",
            overflowWrap: "anywhere",
            userSelect: selectionMode ? "none" : "text",
          }}
        >
          {/* Bubble tail on the first message of a run */}
          {firstInGroup && (
            <svg
              width="8"
              height="13"
              viewBox="0 0 8 13"
              style={{
                position: "absolute",
                top: 0,
                [sameSender ? "right" : "left"]: -8,
                transform: sameSender ? "none" : "scaleX(-1)",
              }}
            >
              <path d="M0 0h8L1.5 8.5C.7 9.5 0 10 0 10z" fill={bubbleColor} />
            </svg>
          )}

          {actionable && !selectionMode && (
            <IconButton
              className="msg-arrow"
              size="small"
              onClick={openMenuFromArrow}
              aria-label="Message options"
              sx={{
                position: "absolute",
                zIndex: 2,
                top: 2,
                right: 2,
                p: "1px",
                color: visualOnly ? "white" : "rgba(0,0,0,0.45)",
                background: visualOnly
                  ? "radial-gradient(rgba(0,0,0,0.35), transparent 70%)"
                  : `radial-gradient(${bubbleColor} 55%, transparent 75%)`,
                // Phones use long-press instead (like WhatsApp); desktop shows it on hover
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
                color: liteBlue,
                fontWeight: 600,
                fontSize: 12.8,
                px: attachments.length && !deletedForEveryone ? "6px" : 0,
                pt: attachments.length && !deletedForEveryone ? "3px" : 0,
              }}
            >
              {sender?.name}
            </Typography>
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
                color: "text.secondary",
                pr: 6,
              }}
            >
              <BlockIcon sx={{ fontSize: 16 }} />
              {sameSender ? "You deleted this message" : "This message was deleted"}
            </Typography>
          ) : (
            <>
              {attachments.length > 0 && (
                <MessageAttachments
                  attachments={attachments}
                  mine={sameSender}
                  disabled={selectionMode}
                  createdAt={createdAt}
                  meta={visualOnly ? timeLabel : null}
                />
              )}

              {content && (
                <Box sx={{ px: attachments.length ? "6px" : 0, pt: attachments.length ? 0.5 : 0 }}>
                  {firstLink && <LinkPreview url={firstLink} mine={sameSender} disabled={selectionMode} />}
                  <Typography
                    component="div"
                    sx={{ fontSize: "14.2px", lineHeight: 1.4, whiteSpace: "pre-wrap" }}
                  >
                    <Linkify text={content} onLinkClick={(e) => selectionMode && e.preventDefault()} />
                    {/* room for the time so it sits on the last line */}
                    <span style={{ display: "inline-block", width: 44 }} />
                  </Typography>
                </Box>
              )}
            </>
          )}

          {!visualOnly && (
            <Box
              sx={{
                position: "absolute",
                right: 7,
                bottom: content || deletedForEveryone ? 4 : 2,
                color: "rgba(17,27,33,0.55)",
                ...(attachments.length && !content && !deletedForEveryone
                  ? { position: "static", textAlign: "right", px: "6px", pb: "2px", pt: "2px" }
                  : {}),
              }}
            >
              {timeLabel}
            </Box>
          )}
        </motion.div>
      </Box>
    </Box>
  );
};

export { isRealMessage };
export default memo(MessageComponent);
