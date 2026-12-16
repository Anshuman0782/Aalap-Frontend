import React from "react";
import { Box, Skeleton, Stack, Typography } from "@mui/material";
import { chatTheme } from "../../constants/chatTheme";

// Loading placeholders shaped like the real screens, in Aalap colours.

const darkBone = { bgcolor: "rgba(255,255,255,0.09)", "&::after": { background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)" } };
const lightBone = { bgcolor: "rgba(59,59,114,0.08)", "&::after": { background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)" } };

const Bone = ({ dark, sx, ...props }) => (
  <Skeleton animation="wave" {...props} sx={{ ...(dark ? darkBone : lightBone), ...sx }} />
);

// Conversation rows on the dark chat list
export const ChatListSkeleton = ({ rows = 8 }) => (
  <Stack
    sx={{
      height: "100%",
      overflow: "hidden",
      background: "linear-gradient(180deg, #1e1e3f 0%, #2c2c54 55%, #3b3b72 100%)",
    }}
  >
    <Box sx={{ px: 2, pt: 2, pb: 1 }}>
      <Bone dark variant="text" width={70} height={32} />
    </Box>
    <Box sx={{ px: 1.5, pb: 1 }}>
      <Bone dark variant="rounded" height={38} sx={{ borderRadius: "20px" }} />
    </Box>
    {Array.from({ length: rows }).map((_, i) => (
      <Stack key={i} direction="row" alignItems="center" spacing={1.5} sx={{ px: 2.25, py: 1.25 }}>
        <Bone dark variant="circular" width={52} height={52} sx={{ flexShrink: 0 }} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Bone dark variant="text" width={`${45 + ((i * 17) % 30)}%`} height={22} />
            <Bone dark variant="text" width={34} height={16} />
          </Stack>
          <Bone dark variant="text" width={`${60 + ((i * 23) % 35)}%`} height={18} />
        </Box>
      </Stack>
    ))}
  </Stack>
);

const BUBBLES = [
  { mine: false, w: 46, h: 38 },
  { mine: false, w: 30, h: 38 },
  { mine: true, w: 52, h: 38 },
  { mine: false, w: 62, h: 160 },
  { mine: true, w: 38, h: 38 },
  { mine: true, w: 58, h: 58 },
  { mine: false, w: 40, h: 38 },
];

// Message bubbles on the chat wallpaper
export const MessagesSkeleton = () => (
  <Stack spacing={1.25} sx={{ px: { xs: 1.25, sm: 2.5 }, py: 2 }}>
    <Box sx={{ display: "flex", justifyContent: "center", mb: 0.5 }}>
      <Bone variant="rounded" width={78} height={22} sx={{ borderRadius: "999px" }} />
    </Box>
    {BUBBLES.map((b, i) => (
      <Box key={i} sx={{ display: "flex", justifyContent: b.mine ? "flex-end" : "flex-start" }}>
        <Bone
          variant="rounded"
          height={b.h}
          sx={{
            width: `${b.w}%`,
            maxWidth: 420,
            borderRadius: `${chatTheme.radius}px`,
            [b.mine ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: `${chatTheme.cornerRadius}px`,
            ...(b.mine ? { bgcolor: "rgba(90,74,156,0.16)" } : { bgcolor: "rgba(255,255,255,0.9)" }),
          }}
        />
      </Box>
    ))}
  </Stack>
);

// Whole chat screen: header, bubbles, message box
export const ChatScreenSkeleton = () => (
  <Stack sx={{ height: "100%" }}>
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.5}
      sx={{ px: 2, py: 1.25, background: "linear-gradient(90deg, #1e1e3f, #3b3b72)", flexShrink: 0 }}
    >
      <Bone dark variant="circular" width={46} height={46} />
      <Box sx={{ flex: 1 }}>
        <Bone dark variant="text" width={140} height={22} />
        <Bone dark variant="text" width={70} height={16} />
      </Box>
      <Bone dark variant="circular" width={40} height={40} />
      <Bone dark variant="circular" width={40} height={40} />
    </Stack>
    <Box
      sx={{
        flex: 1,
        overflow: "hidden",
        bgcolor: chatTheme.wallpaper,
        backgroundImage: chatTheme.wallpaperPattern,
        backgroundSize: chatTheme.wallpaperSize,
      }}
    >
      <MessagesSkeleton />
    </Box>
    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ p: 1.5, bgcolor: "background.paper", flexShrink: 0 }}>
      <Bone variant="rounded" height={46} sx={{ flex: 1, borderRadius: "25px" }} />
      <Bone variant="circular" width={48} height={48} />
    </Stack>
  </Stack>
);

// Contact / group info drawer
export const InfoSkeleton = () => (
  <Stack alignItems="center" spacing={1.5} sx={{ mt: 2 }}>
    <Bone dark variant="circular" width={140} height={140} />
    <Bone dark variant="text" width="55%" height={36} />
    <Bone dark variant="text" width="30%" height={20} />
    <Stack direction="row" spacing={4} sx={{ py: 1 }}>
      <Bone dark variant="circular" width={52} height={52} />
      <Bone dark variant="circular" width={52} height={52} />
    </Stack>
    <Bone dark variant="rounded" width="100%" height={130} sx={{ borderRadius: "16px" }} />
    <Bone dark variant="rounded" width="100%" height={180} sx={{ borderRadius: "16px" }} />
  </Stack>
);

// First load of the app: top bar + chat list (+ empty chat area on bigger screens)
export const AppSkeleton = () => (
  <Stack sx={{ height: "100dvh", overflow: "hidden" }}>
    <Stack
      direction="row"
      alignItems="center"
      sx={{ bgcolor: "#ea7070", height: { xs: 56, sm: 64 }, px: 2, flexShrink: 0 }}
    >
      <Typography variant="h6" sx={{ color: "white", fontWeight: 700, flex: 1 }}>
        Aalap
      </Typography>
      <Stack direction="row" spacing={1.5}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} variant="circular" width={26} height={26} sx={{ bgcolor: "rgba(255,255,255,0.3)" }} />
        ))}
      </Stack>
    </Stack>
    <Stack direction="row" sx={{ flex: 1, minHeight: 0 }}>
      <Box sx={{ width: { xs: "100%", sm: "34%", md: "25%" }, height: "100%" }}>
        <ChatListSkeleton />
      </Box>
      <Box
        sx={{
          display: { xs: "none", sm: "flex" },
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          bgcolor: chatTheme.wallpaper,
          backgroundImage: chatTheme.wallpaperPattern,
          backgroundSize: chatTheme.wallpaperSize,
        }}
      >
        <Stack alignItems="center" spacing={1.5} sx={{ width: "50%", maxWidth: 360 }}>
          <Bone variant="circular" width={84} height={84} />
          <Bone variant="text" width="70%" height={34} />
          <Bone variant="text" width="90%" height={20} />
        </Stack>
      </Box>
    </Stack>
  </Stack>
);
