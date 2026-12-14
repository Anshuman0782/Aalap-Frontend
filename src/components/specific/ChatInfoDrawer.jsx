import React, { useState } from "react";
import {
  Avatar,
  Box,
  Chip,
  Drawer,
  IconButton,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import {
  Close as CloseIcon,
  Call as CallIcon,
  Videocam as VideocamIcon,
  AlternateEmail as AtIcon,
  InfoOutlined as InfoIcon,
  CalendarMonth as CalendarIcon,
  Link as LinkIcon,
  PlayCircle as PlayIcon,
} from "@mui/icons-material";
import moment from "moment";
import { useChatInfoQuery } from "../../redux/api/api";
import { attachmentKind, transformImage } from "../../lib/features";
import FileCard from "../shared/FileCard";
import MediaViewer from "../shared/MediaViewer";

const ONLINE = "#4ade80";

const Section = ({ title, children }) => (
  <Box sx={{ bgcolor: "rgba(255,255,255,0.06)", borderRadius: "16px", p: 2 }}>
    {title && (
      <Typography variant="overline" sx={{ opacity: 0.6, letterSpacing: 1.2, display: "block", mb: 1 }}>
        {title}
      </Typography>
    )}
    {children}
  </Box>
);

const InfoRow = ({ icon, label, value }) => (
  <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ py: 0.75 }}>
    <Box sx={{ color: ONLINE, mt: "2px" }}>{icon}</Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ wordBreak: "break-word" }}>{value || "—"}</Typography>
      <Typography variant="caption" sx={{ opacity: 0.6 }}>
        {label}
      </Typography>
    </Box>
  </Stack>
);

const ActionButton = ({ icon, label, onClick, disabled }) => (
  <Stack alignItems="center" spacing={0.5}>
    <IconButton
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      sx={{
        width: 52,
        height: 52,
        color: ONLINE,
        bgcolor: "rgba(74,222,128,0.12)",
        "&:hover": { bgcolor: "rgba(74,222,128,0.22)" },
        "&.Mui-disabled": { color: "rgba(255,255,255,0.3)", bgcolor: "rgba(255,255,255,0.05)" },
      }}
    >
      {icon}
    </IconButton>
    <Typography variant="caption" sx={{ opacity: 0.8 }}>
      {label}
    </Typography>
  </Stack>
);

const EmptyNote = ({ children }) => (
  <Typography variant="body2" sx={{ opacity: 0.6, py: 2, textAlign: "center" }}>
    {children}
  </Typography>
);

const MediaGrid = ({ media, onOpen }) => (
  <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 0.75 }}>
    {media.map((item, i) => {
      const video = attachmentKind(item) === "video";
      return (
        <Box
          key={i}
          onClick={() => onOpen(i)}
          sx={{
            position: "relative",
            aspectRatio: "1",
            borderRadius: "10px",
            overflow: "hidden",
            bgcolor: "rgba(0,0,0,0.3)",
            cursor: "pointer",
          }}
        >
          {video ? (
            <video
              src={item.url}
              preload="metadata"
              muted
              playsInline
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          ) : (
            <img
              src={transformImage(item.url, 240)}
              alt="Shared media"
              loading="lazy"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          )}
          {video && (
            <PlayIcon
              sx={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", fontSize: 34, color: "white", opacity: 0.9 }}
            />
          )}
        </Box>
      );
    })}
  </Box>
);

const LinkList = ({ links }) => (
  <Stack spacing={1}>
    {links.map((l, i) => {
      let host = l.url;
      try {
        host = new URL(l.url).hostname.replace(/^www\./, "");
      } catch {
        /* keep raw */
      }
      return (
        <Stack
          key={i}
          component="a"
          href={l.url}
          target="_blank"
          rel="noopener noreferrer"
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{
            p: 1,
            borderRadius: "10px",
            bgcolor: "rgba(255,255,255,0.06)",
            color: "white",
            textDecoration: "none",
            "&:hover": { bgcolor: "rgba(255,255,255,0.1)" },
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              flexShrink: 0,
              borderRadius: "8px",
              bgcolor: "rgba(74,222,128,0.15)",
              color: ONLINE,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <LinkIcon />
          </Box>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography noWrap fontWeight={600} fontSize={14}>
              {host}
            </Typography>
            <Typography noWrap variant="caption" sx={{ opacity: 0.65, display: "block" }}>
              {l.url}
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ opacity: 0.5, flexShrink: 0 }}>
            {moment(l.createdAt).format("D MMM")}
          </Typography>
        </Stack>
      );
    })}
  </Stack>
);

const DocList = ({ docs }) => (
  <Stack spacing={1}>
    {docs.map((d, i) => (
      <Box key={i} sx={{ "& > div": { bgcolor: "rgba(255,255,255,0.92)", color: "#111b21" } }}>
        <FileCard attachment={d} compact />
      </Box>
    ))}
  </Stack>
);

const SharedContent = ({ info }) => {
  const [tab, setTab] = useState(0);
  const [viewer, setViewer] = useState(-1);
  const media = info.media || [];
  const links = info.links || [];
  const docs = info.docs || [];

  return (
    <Box sx={{ bgcolor: "rgba(255,255,255,0.06)", borderRadius: "16px", overflow: "hidden" }}>
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        variant="fullWidth"
        textColor="inherit"
        TabIndicatorProps={{ sx: { bgcolor: ONLINE, height: 3 } }}
        sx={{ borderBottom: "1px solid rgba(255,255,255,0.1)", "& .MuiTab-root": { textTransform: "none", fontWeight: 600, minHeight: 48 } }}
      >
        <Tab label={`Media${media.length ? ` (${media.length})` : ""}`} />
        <Tab label={`Links${links.length ? ` (${links.length})` : ""}`} />
        <Tab label={`Docs${docs.length ? ` (${docs.length})` : ""}`} />
      </Tabs>
      <Box sx={{ p: 1.5 }}>
        {tab === 0 &&
          (media.length ? <MediaGrid media={media} onOpen={setViewer} /> : <EmptyNote>No photos or videos yet</EmptyNote>)}
        {tab === 1 && (links.length ? <LinkList links={links} /> : <EmptyNote>No links shared yet</EmptyNote>)}
        {tab === 2 && (docs.length ? <DocList docs={docs} /> : <EmptyNote>No documents shared yet</EmptyNote>)}
      </Box>
      <MediaViewer items={media} index={Math.max(viewer, 0)} open={viewer >= 0} onClose={() => setViewer(-1)} />
    </Box>
  );
};

const ChatInfoDrawer = ({ open, onClose, chatId, isOnline, onCall, callDisabled }) => {
  const { data, isLoading, isError } = useChatInfoQuery(chatId, { skip: !open || !chatId });
  const info = data?.info;
  const person = info?.user;
  const isGroup = info?.groupChat;

  const title = isGroup ? info?.name : person?.name;
  const avatarSrc = isGroup ? info?.members?.[0]?.avatar : person?.avatar;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 400 },
          color: "white",
          background: "linear-gradient(180deg, #1e1e3f 0%, #2c2c54 60%, #3b3b72 100%)",
        },
      }}
    >
      <Stack direction="row" alignItems="center" sx={{ px: 1, py: 1 }}>
        <IconButton onClick={onClose} sx={{ color: "white" }} aria-label="Close">
          <CloseIcon />
        </IconButton>
        <Typography fontWeight={600} sx={{ ml: 1 }}>
          {isGroup ? "Group info" : "Contact info"}
        </Typography>
      </Stack>

      <Box sx={{ flex: 1, overflowY: "auto", px: 2, pb: 3 }}>
        {isLoading ? (
          <Stack alignItems="center" spacing={2} sx={{ mt: 2 }}>
            <Skeleton variant="circular" width={140} height={140} sx={{ bgcolor: "rgba(255,255,255,0.1)" }} />
            <Skeleton width="60%" height={36} sx={{ bgcolor: "rgba(255,255,255,0.1)" }} />
            <Skeleton variant="rounded" width="100%" height={120} sx={{ bgcolor: "rgba(255,255,255,0.1)" }} />
          </Stack>
        ) : isError || !info ? (
          <Typography sx={{ mt: 4, textAlign: "center", opacity: 0.7 }}>
            Couldn't load details.
          </Typography>
        ) : (
          <Stack spacing={2}>
            {/* Identity */}
            <Stack alignItems="center" spacing={1} sx={{ pt: 1 }}>
              <Box sx={{ position: "relative" }}>
                <Avatar
                  src={transformImage(avatarSrc || "", 400)}
                  alt={title}
                  sx={{
                    width: 140,
                    height: 140,
                    fontSize: 52,
                    border: "3px solid",
                    borderColor: !isGroup && isOnline ? ONLINE : "rgba(255,255,255,0.3)",
                    boxShadow: "0 12px 40px rgba(0,0,0,0.4)",
                  }}
                >
                  {title?.[0]}
                </Avatar>
              </Box>
              <Typography variant="h5" fontWeight={700} textAlign="center">
                {title}
              </Typography>
              {isGroup ? (
                <Typography sx={{ opacity: 0.7 }}>
                  Group · {info.members.length} members
                </Typography>
              ) : (
                <Typography sx={{ color: isOnline ? ONLINE : "rgba(255,255,255,0.6)" }}>
                  {isOnline ? "online" : "offline"}
                </Typography>
              )}
            </Stack>

            {/* Quick actions */}
            {!isGroup && onCall && (
              <Stack direction="row" justifyContent="center" spacing={4}>
                <ActionButton
                  icon={<CallIcon />}
                  label="Voice"
                  disabled={callDisabled}
                  onClick={() => onCall("audio")}
                />
                <ActionButton
                  icon={<VideocamIcon />}
                  label="Video"
                  disabled={callDisabled}
                  onClick={() => onCall("video")}
                />
              </Stack>
            )}

            {!isGroup && person && (
              <Section title="About">
                <InfoRow icon={<InfoIcon fontSize="small" />} label="Bio" value={person.bio} />
                <InfoRow icon={<AtIcon fontSize="small" />} label="Username" value={person.username} />
                <InfoRow
                  icon={<CalendarIcon fontSize="small" />}
                  label="Joined Aalap"
                  value={moment(person.createdAt).format("D MMMM YYYY")}
                />
              </Section>
            )}

            {isGroup && (
              <Section title={`${info.members.length} members`}>
                <Stack spacing={1.25}>
                  {info.members.map((m) => (
                    <Stack key={m._id} direction="row" alignItems="center" spacing={1.5}>
                      <Avatar src={transformImage(m.avatar)} alt={m.name} sx={{ width: 42, height: 42 }}>
                        {m.name?.[0]}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography noWrap fontWeight={600}>
                          {m.name}
                        </Typography>
                        <Typography noWrap variant="caption" sx={{ opacity: 0.6 }}>
                          {m.bio || `@${m.username}`}
                        </Typography>
                      </Box>
                      {String(m._id) === String(info.creator) && (
                        <Chip
                          label="Admin"
                          size="small"
                          sx={{ bgcolor: "rgba(74,222,128,0.15)", color: ONLINE, fontWeight: 700 }}
                        />
                      )}
                    </Stack>
                  ))}
                </Stack>
                <Typography variant="caption" sx={{ display: "block", mt: 1.5, opacity: 0.55 }}>
                  Created {moment(info.createdAt).format("D MMMM YYYY")}
                </Typography>
              </Section>
            )}

            <SharedContent info={info} />
          </Stack>
        )}
      </Box>
    </Drawer>
  );
};

export default ChatInfoDrawer;
