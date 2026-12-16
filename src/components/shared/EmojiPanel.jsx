import React, { useEffect, useRef } from "react";
import { Box, ClickAwayListener, IconButton, Stack, Typography } from "@mui/material";
import { Close as CloseIcon } from "@mui/icons-material";
import EmojiPicker, { EmojiStyle, SuggestionMode } from "emoji-picker-react";

const QUICK = ["😂", "❤️", "👍", "🙏", "😍", "😭", "🔥", "🎉", "😊", "🥰"];

// Emoji panel above the message box: a quick row of favourites plus the full
// picker (search, categories, skin tones, recently used). Stays open so you
// can add several emoji; closes on Escape or a click outside.
const EmojiPanel = ({ open, onPick, onClose, toggleRef }) => {
  const boxRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <ClickAwayListener
      onClickAway={(e) => {
        if (toggleRef?.current?.contains(e.target)) return; // the toggle button handles itself
        onClose();
      }}
    >
      <Box
        ref={boxRef}
        sx={{
          position: "absolute",
          bottom: "calc(100% + 10px)",
          left: { xs: 6, sm: 10 },
          right: { xs: 6, sm: "auto" },
          width: { sm: 370 },
          zIndex: 20,
          borderRadius: "20px",
          overflow: "hidden",
          bgcolor: "white",
          boxShadow: "0 18px 50px rgba(30,30,63,0.28)",
          border: "1px solid rgba(59,59,114,0.1)",
          transformOrigin: "bottom left",
          animation: "aalapEmojiIn .16s ease-out",
          "@keyframes aalapEmojiIn": {
            from: { opacity: 0, transform: "translateY(8px) scale(.97)" },
            to: { opacity: 1, transform: "none" },
          },
          // Aalap colours for the picker
          "& .EmojiPickerReact": {
            "--epr-bg-color": "#ffffff",
            "--epr-category-label-bg-color": "rgba(255,255,255,0.96)",
            "--epr-highlight-color": "#ea7070",
            "--epr-hover-bg-color": "rgba(234,112,112,0.12)",
            "--epr-focus-bg-color": "rgba(234,112,112,0.16)",
            "--epr-search-input-bg-color": "#f3f1fa",
            "--epr-search-input-bg-color-active": "#ffffff",
            "--epr-search-border-color": "#ea7070",
            "--epr-search-input-border-radius": "12px",
            "--epr-category-icon-active-color": "#ea7070",
            "--epr-text-color": "#2c2c54",
            "--epr-picker-border-radius": "0px",
            "--epr-emoji-size": "28px",
            "--epr-category-label-height": "30px",
            border: "none !important",
          },
          "& .epr-category-nav": { px: "10px !important" },
          "& .epr-emoji-category-label": { fontWeight: 700, fontSize: "12px", color: "#5a4a9c", textTransform: "uppercase", letterSpacing: ".06em" },
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          sx={{ px: 1.25, py: 0.75, background: "linear-gradient(110deg, #2c2c54, #474787)", color: "white" }}
        >
          <Typography variant="caption" sx={{ fontWeight: 700, opacity: 0.8, mr: 1, whiteSpace: "nowrap" }}>
            Quick
          </Typography>
          <Stack direction="row" sx={{ flex: 1, overflowX: "auto", scrollbarWidth: "none" }}>
            {QUICK.map((e) => (
              <Box
                key={e}
                component="button"
                type="button"
                onClick={() => onPick(e)}
                aria-label={`Insert ${e}`}
                sx={{
                  border: 0,
                  bgcolor: "transparent",
                  fontSize: 22,
                  lineHeight: 1,
                  p: 0.5,
                  borderRadius: "10px",
                  cursor: "pointer",
                  transition: "transform .12s, background-color .12s",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.14)", transform: "scale(1.2)" },
                }}
              >
                {e}
              </Box>
            ))}
          </Stack>
          <IconButton size="small" onClick={onClose} sx={{ color: "white" }} aria-label="Close emoji">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
        <EmojiPicker
          onEmojiClick={(d) => onPick(d.emoji)}
          width="100%"
          height={340}
          lazyLoadEmojis
          emojiStyle={EmojiStyle.NATIVE}
          suggestedEmojisMode={SuggestionMode.RECENT}
          searchPlaceholder="Search emoji"
          previewConfig={{ showPreview: false }}
          skinTonesDisabled={false}
        />
      </Box>
    </ClickAwayListener>
  );
};

export default EmojiPanel;
