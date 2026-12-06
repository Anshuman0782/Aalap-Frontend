import { Box, Checkbox, IconButton, Typography } from "@mui/material";
import {
  Block as BlockIcon,
  KeyboardArrowDown as ArrowDownIcon,
} from "@mui/icons-material";
import React, { memo, useRef } from "react";
import { liteBlue } from "../../constants/color";
import moment from "moment";
import { fileFormat } from "../../lib/features";
import RenderAttachment from "./RenderAttachment";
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

  const timeAgo = moment(createdAt).fromNow();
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
        py: selectionMode ? 0.5 : 0,
        borderRadius: "8px",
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
          initial={{ opacity: 0, x: "-100%" }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          style={{
            position: "relative",
            backgroundColor: sameSender ? "#DCF8C6" : "#E5E5EA",
            color: "black",
            borderRadius: "12px",
            padding: actionable ? "8px 32px 8px 16px" : "8px 16px",
            maxWidth: "80%",
            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
            fontSize: "14px",
            wordWrap: "break-word",
            userSelect: selectionMode ? "none" : "text",
          }}
        >
          {actionable && !selectionMode && (
            <IconButton
              className="msg-arrow"
              size="small"
              onClick={openMenuFromArrow}
              aria-label="Message options"
              sx={{
                position: "absolute",
                top: 2,
                right: 2,
                p: "2px",
                opacity: { xs: 0.6, md: 0 },
                transition: "opacity 0.15s",
              }}
            >
              <ArrowDownIcon fontSize="small" />
            </IconButton>
          )}

          {!sameSender && (
            <Typography color={liteBlue} fontWeight={"600"} variant="caption">
              {sender?.name}
            </Typography>
          )}

          {deletedForEveryone ? (
            <Typography
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                fontStyle: "italic",
                color: "text.secondary",
              }}
            >
              <BlockIcon fontSize="small" />
              {sameSender ? "You deleted this message" : "This message was deleted"}
            </Typography>
          ) : (
            <>
              {content && <Typography>{content}</Typography>}

              {attachments.length > 0 &&
                attachments.map((attachment, index) => {
                  const url = attachment.url;
                  const file = fileFormat(url);

                  return (
                    <Box key={index}>
                      <a
                        href={url}
                        target="_blank"
                        download
                        onClick={(e) => selectionMode && e.preventDefault()}
                        style={{ color: "black" }}
                      >
                        {RenderAttachment(file, url)}
                      </a>
                    </Box>
                  );
                })}
            </>
          )}

          <Typography variant="caption" color={"text.secondary"}>
            {timeAgo}
          </Typography>
        </motion.div>
      </Box>
    </Box>
  );
};

export { isRealMessage };
export default memo(MessageComponent);
