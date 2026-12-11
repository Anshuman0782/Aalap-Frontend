import React, { useEffect, useRef, useState } from "react";
import { Avatar, Box, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import {
  Call as CallIcon,
  CallEnd as CallEndIcon,
  Mic as MicIcon,
  MicOff as MicOffIcon,
  Videocam as VideocamIcon,
  VideocamOff as VideocamOffIcon,
  Cameraswitch as FlipIcon,
} from "@mui/icons-material";
import { keyframes } from "@emotion/react";
import { transformImage } from "../../lib/features";

const ripple = keyframes`
  0% { transform: scale(1); opacity: 0.55; }
  100% { transform: scale(2.1); opacity: 0; }
`;

const shake = keyframes`
  0%, 100% { transform: rotate(0); }
  20%, 60% { transform: rotate(-14deg); }
  40%, 80% { transform: rotate(14deg); }
`;

const formatDuration = (ms) => {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(h ? 2 : 1, "0");
  const ss = String(s).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};

const RoundButton = ({ label, onClick, color = "rgba(255,255,255,0.16)", icon, size = 60, active, sx }) => (
  <Stack alignItems="center" spacing={0.75}>
    <Tooltip title={label}>
      <IconButton
        onClick={onClick}
        aria-label={label}
        sx={{
          width: size,
          height: size,
          bgcolor: active === false ? "white" : color,
          color: active === false ? "#1e1e3f" : "white",
          backdropFilter: "blur(8px)",
          transition: "transform 0.15s, background-color 0.2s",
          "&:hover": { bgcolor: active === false ? "#e9ecef" : color, transform: "scale(1.07)" },
          "&:active": { transform: "scale(0.95)" },
          ...sx,
        }}
      >
        {icon}
      </IconButton>
    </Tooltip>
    <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.8)" }}>
      {label}
    </Typography>
  </Stack>
);

const PulsingAvatar = ({ src, name, size = 128, animate = true }) => (
  <Box sx={{ position: "relative", width: size, height: size }}>
    {animate &&
      [0, 0.8].map((delay) => (
        <Box
          key={delay}
          sx={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            border: "2px solid rgba(255,255,255,0.6)",
            animation: `${ripple} 1.8s ease-out ${delay}s infinite`,
          }}
        />
      ))}
    <Avatar
      src={transformImage(src || "", 300)}
      alt={name}
      sx={{
        width: size,
        height: size,
        fontSize: size / 2.6,
        border: "3px solid rgba(255,255,255,0.85)",
        boxShadow: "0 10px 40px rgba(0,0,0,0.4)",
      }}
    >
      {name?.[0]}
    </Avatar>
  </Box>
);

// Callback ref: attaches the stream whenever the element mounts or the
// stream changes (the same stream can move between elements).
const useMediaElement = (stream) => {
  const elRef = useRef(null);
  const attach = (el) => {
    if (!el) return;
    if (el.srcObject !== stream) el.srcObject = stream || null;
    if (stream) el.play?.().catch(() => {});
  };
  useEffect(() => {
    attach(elRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stream]);
  return (el) => {
    elRef.current = el;
    attach(el);
  };
};

const CallScreen = ({
  call,
  endMessage,
  localStream,
  remoteStream,
  micOn,
  camOn,
  remoteMedia,
  connectedAt,
  onAccept,
  onReject,
  onEnd,
  onToggleMic,
  onToggleCam,
  onFlipCamera,
  facingMode = "user",
}) => {
  // Mirror only the front camera, like a real mirror
  const mirror = facingMode === "environment" ? "none" : "scaleX(-1)";
  const { type, peer, direction, status } = call;
  const isVideo = type === "video";

  const remoteVideoRef = useMediaElement(isVideo ? remoteStream : null);
  const remoteAudioRef = useMediaElement(!isVideo ? remoteStream : null);
  const localVideoRef = useMediaElement(isVideo ? localStream : null);

  const [now, setNow] = useState(Date.now());
  const [canFlip, setCanFlip] = useState(false);

  useEffect(() => {
    if (!connectedAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [connectedAt]);

  useEffect(() => {
    if (!isVideo || !navigator.mediaDevices?.enumerateDevices) return;
    navigator.mediaDevices
      .enumerateDevices()
      .then((d) => setCanFlip(d.filter((x) => x.kind === "videoinput").length > 1))
      .catch(() => {});
  }, [isVideo, localStream]);

  const label = isVideo ? "video call" : "voice call";
  let statusText;
  if (status === "ended") statusText = endMessage;
  else if (status === "ringing") statusText = `Incoming ${label}…`;
  else if (status === "calling") statusText = "Calling…";
  else if (status === "connecting") statusText = "Connecting…";
  else if (status === "reconnecting") statusText = "Reconnecting…";
  else statusText = connectedAt ? formatDuration(now - connectedAt) : "Connected";

  const showRemoteVideo = isVideo && remoteStream && remoteMedia.video && (status === "active" || status === "reconnecting");
  const showLocalPip = isVideo && localStream && status !== "ringing" && status !== "ended";
  const localFull = isVideo && localStream && !remoteStream && (status === "calling" || status === "connecting");

  return (
    <Box
      role="dialog"
      aria-label={`${label} with ${peer?.name}`}
      sx={{
        position: "fixed",
        inset: 0,
        zIndex: 2000,
        color: "white",
        overflow: "hidden",
        background:
          "radial-gradient(circle at 30% 20%, #474787 0%, #2c2c54 45%, #14142b 100%)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Remote video fills the screen */}
      {isVideo && (
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            background: "#000",
            display: showRemoteVideo ? "block" : "none",
          }}
        />
      )}
      {!isVideo && <audio ref={remoteAudioRef} autoPlay />}

      {/* While calling, your own camera fills the screen behind the UI */}
      {localFull && (
        <Box sx={{ position: "absolute", inset: 0, opacity: 0.45 }}>
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: mirror }}
          />
        </Box>
      )}

      {/* Shade for readable text over video */}
      {(showRemoteVideo || localFull) && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 65%, rgba(0,0,0,0.7) 100%)",
          }}
        />
      )}

      {/* Header / identity */}
      <Stack
        alignItems="center"
        spacing={showRemoteVideo ? 0.5 : 2.5}
        sx={{
          position: "relative",
          zIndex: 1,
          pt: showRemoteVideo ? 3 : { xs: "12vh", sm: "10vh" },
          px: 2,
          textAlign: "center",
        }}
      >
        {!showRemoteVideo && (
          <PulsingAvatar
            src={peer?.avatar}
            name={peer?.name}
            size={showRemoteVideo ? 56 : 128}
            animate={status === "ringing" || status === "calling"}
          />
        )}
        <Typography variant={showRemoteVideo ? "h6" : "h4"} fontWeight={700}>
          {peer?.name}
        </Typography>
        <Typography sx={{ opacity: 0.85, fontVariantNumeric: "tabular-nums" }}>
          {statusText}
        </Typography>
        {status === "active" && !remoteMedia.audio && (
          <Typography variant="caption" sx={{ bgcolor: "rgba(0,0,0,0.4)", px: 1.5, py: 0.5, borderRadius: 4 }}>
            {peer?.name} muted their microphone
          </Typography>
        )}
        {status === "active" && isVideo && !remoteMedia.video && (
          <Typography variant="caption" sx={{ opacity: 0.8 }}>
            Camera is off
          </Typography>
        )}
      </Stack>

      {/* Your own camera, picture-in-picture */}
      {showLocalPip && !localFull && (
        <Box
          sx={{
            position: "absolute",
            zIndex: 2,
            right: { xs: 12, sm: 24 },
            top: { xs: 76, sm: 24 },
            width: { xs: 104, sm: 200 },
            aspectRatio: "3 / 4",
            borderRadius: "16px",
            overflow: "hidden",
            border: "2px solid rgba(255,255,255,0.7)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
            bgcolor: "#1e1e3f",
          }}
        >
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: mirror,
              display: camOn ? "block" : "none",
            }}
          />
          {!camOn && (
            <Stack alignItems="center" justifyContent="center" sx={{ height: "100%" }}>
              <VideocamOffIcon sx={{ opacity: 0.7 }} />
            </Stack>
          )}
        </Box>
      )}

      <Box sx={{ flex: 1 }} />

      {/* Controls */}
      <Box sx={{ position: "relative", zIndex: 1, pb: { xs: 5, sm: 6 }, px: 2 }}>
        {status === "ringing" ? (
          <Stack direction="row" justifyContent="center" spacing={{ xs: 10, sm: 14 }}>
            <RoundButton
              label="Decline"
              onClick={onReject}
              color="#e03131"
              size={70}
              icon={<CallEndIcon fontSize="large" />}
            />
            <RoundButton
              label="Accept"
              onClick={onAccept}
              color="#2f9e44"
              size={70}
              icon={
                isVideo ? (
                  <VideocamIcon fontSize="large" />
                ) : (
                  <CallIcon fontSize="large" sx={{ animation: `${shake} 1.2s ease-in-out infinite` }} />
                )
              }
            />
          </Stack>
        ) : status === "ended" ? null : (
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="flex-start"
            spacing={{ xs: 2.5, sm: 4 }}
            sx={{
              mx: "auto",
              width: "fit-content",
              px: { xs: 2, sm: 3 },
              py: 2,
              borderRadius: "28px",
              bgcolor: "rgba(20,20,43,0.55)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <RoundButton
              label={micOn ? "Mute" : "Unmute"}
              onClick={onToggleMic}
              active={micOn}
              icon={micOn ? <MicIcon /> : <MicOffIcon />}
            />
            {isVideo && (
              <RoundButton
                label={camOn ? "Camera off" : "Camera on"}
                onClick={onToggleCam}
                active={camOn}
                icon={camOn ? <VideocamIcon /> : <VideocamOffIcon />}
              />
            )}
            {isVideo && canFlip && (
              <RoundButton label="Flip" onClick={onFlipCamera} icon={<FlipIcon />} />
            )}
            <RoundButton
              label={direction === "outgoing" && status === "calling" ? "Cancel" : "End"}
              onClick={onEnd}
              color="#e03131"
              icon={<CallEndIcon />}
            />
          </Stack>
        )}
      </Box>
    </Box>
  );
};

export default CallScreen;
