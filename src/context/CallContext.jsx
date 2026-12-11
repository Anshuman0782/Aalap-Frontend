// Voice/video calls with WebRTC (free, built into every modern browser).
// Media flows peer-to-peer; the socket.io server only relays signaling.
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import toast from "react-hot-toast";
import { getSocket } from "../socket";
import { getIceServers } from "../lib/iceServers";
import { playRingtone, stopRingtone } from "../lib/ringtone";
import CallScreen from "../components/call/CallScreen";

const EV = {
  CALL_USER: "CALL_USER",
  INCOMING_CALL: "INCOMING_CALL",
  CALL_ACCEPT: "CALL_ACCEPT",
  CALL_ACCEPTED: "CALL_ACCEPTED",
  CALL_REJECT: "CALL_REJECT",
  CALL_END: "CALL_END",
  CALL_ENDED: "CALL_ENDED",
  CALL_FAILED: "CALL_FAILED",
  CALL_STARTED: "CALL_STARTED",
  CALL_HANDLED_ELSEWHERE: "CALL_HANDLED_ELSEWHERE",
  WEBRTC_SIGNAL: "WEBRTC_SIGNAL",
};

const END_MESSAGES = {
  rejected: "Call declined",
  "no-answer": "No answer",
  cancelled: "Call cancelled",
  ended: "Call ended",
  disconnected: "Call dropped (connection lost)",
  failed: "Couldn't connect. The network may be blocking calls",
  offline: "User is offline",
  busy: "User is on another call",
  "self-busy": "You are already in a call",
  media: "Microphone/camera permission is needed for calls",
};

const CallContext = createContext(null);
export const useCall = () => useContext(CallContext);

const getMedia = async (type, facingMode = "user") => {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
  return navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    video:
      type === "video"
        ? { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } }
        : false,
  });
};

export const CallProvider = ({ children }) => {
  const socket = getSocket();

  // call: { callId, type, peer, direction, status, endReason }
  const [call, setCall] = useState(null);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [remoteMedia, setRemoteMedia] = useState({ audio: true, video: true });
  const [connectedAt, setConnectedAt] = useState(null);
  const [facingMode, setFacingMode] = useState("user");

  const callRef = useRef(null);
  const pcRef = useRef(null);
  const localRef = useRef(null);
  const pendingIce = useRef([]);
  const endTimer = useRef(null);

  const updateCall = useCallback((next) => {
    callRef.current = typeof next === "function" ? next(callRef.current) : next;
    setCall(callRef.current);
  }, []);

  // ---------- cleanup ----------
  const cleanup = useCallback(() => {
    stopRingtone();
    pcRef.current?.getSenders?.().forEach((s) => s.track?.stop());
    pcRef.current?.close();
    pcRef.current = null;
    localRef.current?.getTracks().forEach((t) => t.stop());
    localRef.current = null;
    pendingIce.current = [];
    setLocalStream(null);
    setRemoteStream(null);
    setMicOn(true);
    setCamOn(true);
    setRemoteMedia({ audio: true, video: true });
    setConnectedAt(null);
    setFacingMode("user");
  }, []);

  // Show the end reason briefly, then close the call screen
  const finish = useCallback(
    (reason) => {
      cleanup();
      clearTimeout(endTimer.current);
      if (!callRef.current) return;
      updateCall((c) => (c ? { ...c, status: "ended", endReason: reason } : c));
      endTimer.current = setTimeout(() => updateCall(null), 1800);
    },
    [cleanup, updateCall]
  );

  const sendSignal = useCallback(
    (data) => {
      const callId = callRef.current?.callId;
      if (callId) socket.emit(EV.WEBRTC_SIGNAL, { callId, data });
    },
    [socket]
  );

  // ---------- peer connection ----------
  const createPeer = useCallback(
    (stream) => {
      const pc = new RTCPeerConnection({ iceServers: getIceServers() });
      pcRef.current = pc;

      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      pc.onicecandidate = (e) => {
        if (e.candidate) sendSignal({ type: "candidate", candidate: e.candidate });
      };

      pc.ontrack = (e) => {
        const [remote] = e.streams;
        if (remote) setRemoteStream(remote);
        else
          setRemoteStream((prev) => {
            const s = prev || new MediaStream();
            s.addTrack(e.track);
            return s;
          });
      };

      pc.onconnectionstatechange = () => {
        const state = pc.connectionState;
        if (state === "connected") {
          stopRingtone();
          setConnectedAt((t) => t || Date.now());
          updateCall((c) => (c ? { ...c, status: "active" } : c));
        } else if (state === "disconnected") {
          updateCall((c) => (c && c.status === "active" ? { ...c, status: "reconnecting" } : c));
        } else if (state === "failed") {
          const callId = callRef.current?.callId;
          if (callId) socket.emit(EV.CALL_END, { callId });
          finish("failed");
        }
      };

      return pc;
    },
    [finish, sendSignal, socket, updateCall]
  );

  const flushIce = async () => {
    const pc = pcRef.current;
    if (!pc) return;
    for (const c of pendingIce.current) {
      try {
        await pc.addIceCandidate(c);
      } catch (e) {
        /* ignore stale candidates */
      }
    }
    pendingIce.current = [];
  };

  // ---------- actions ----------
  const startCall = useCallback(
    async (peer, type = "video", chatId) => {
      if (callRef.current) return toast.error("You are already in a call");
      if (!window.RTCPeerConnection) return toast.error("Calls are not supported in this browser");

      updateCall({ callId: null, type, peer, direction: "outgoing", status: "calling" });
      try {
        const stream = await getMedia(type);
        localRef.current = stream;
        setLocalStream(stream);
      } catch (e) {
        toast.error(END_MESSAGES.media);
        cleanup();
        return updateCall(null);
      }
      // The user may have cancelled while the permission prompt was open
      if (!callRef.current) return cleanup();

      playRingtone("outgoing");
      socket.emit(EV.CALL_USER, { to: peer._id, type, chatId });
    },
    [cleanup, socket, updateCall]
  );

  const acceptCall = useCallback(async () => {
    const current = callRef.current;
    if (!current || current.status !== "ringing") return;
    stopRingtone();
    updateCall((c) => ({ ...c, status: "connecting" }));

    try {
      const stream = await getMedia(current.type);
      localRef.current = stream;
      setLocalStream(stream);
      createPeer(stream); // ready before the caller's offer arrives
      socket.emit(EV.CALL_ACCEPT, { callId: current.callId });
    } catch (e) {
      socket.emit(EV.CALL_REJECT, { callId: current.callId });
      toast.error(END_MESSAGES.media);
      finish("media");
    }
  }, [createPeer, finish, socket, updateCall]);

  const rejectCall = useCallback(() => {
    const current = callRef.current;
    if (!current) return;
    socket.emit(EV.CALL_REJECT, { callId: current.callId });
    cleanup();
    updateCall(null);
  }, [cleanup, socket, updateCall]);

  const endCall = useCallback(() => {
    const current = callRef.current;
    if (!current) return;
    if (current.callId) socket.emit(EV.CALL_END, { callId: current.callId });
    finish("ended");
  }, [finish, socket]);

  const camOnRef = useRef(true);
  useEffect(() => {
    camOnRef.current = camOn;
  }, [camOn]);

  const toggleMic = useCallback(() => {
    const track = localRef.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setMicOn(track.enabled);
    sendSignal({ type: "media-state", audio: track.enabled, video: camOnRef.current });
  }, [sendSignal]);

  const toggleCam = useCallback(() => {
    const track = localRef.current?.getVideoTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setCamOn(track.enabled);
    const audio = localRef.current?.getAudioTracks()[0]?.enabled ?? true;
    sendSignal({ type: "media-state", audio, video: track.enabled });
  }, [sendSignal]);

  // Switch between front and back camera (phones).
  // Many phones can open only one camera at a time, so the current camera
  // is released first. We try facingMode, then fall back to cycling through
  // the device's cameras by id.
  const videoDeviceIdx = useRef(0);
  const flipCamera = useCallback(async () => {
    const stream = localRef.current;
    const oldTrack = stream?.getVideoTracks()[0];
    if (!oldTrack) return;
    const wasEnabled = oldTrack.enabled;
    const nextFacing = facingMode === "user" ? "environment" : "user";
    const oldDeviceId = oldTrack.getSettings?.().deviceId;

    oldTrack.stop();
    stream.removeTrack(oldTrack);

    const tryGet = (video) =>
      navigator.mediaDevices.getUserMedia({ video, audio: false }).then((s) => s.getVideoTracks()[0]);

    let newTrack = null;
    try {
      newTrack = await tryGet({ facingMode: { ideal: nextFacing } });
      // Some browsers ignore facingMode and return the same camera
      if (newTrack.getSettings?.().deviceId === oldDeviceId) {
        newTrack.stop();
        newTrack = null;
      }
    } catch (e) {
      newTrack = null;
    }

    if (!newTrack) {
      try {
        const cams = (await navigator.mediaDevices.enumerateDevices()).filter(
          (d) => d.kind === "videoinput"
        );
        const others = cams.filter((c) => c.deviceId && c.deviceId !== oldDeviceId);
        if (others.length) {
          videoDeviceIdx.current = (videoDeviceIdx.current + 1) % others.length;
          newTrack = await tryGet({ deviceId: { exact: others[videoDeviceIdx.current].deviceId } });
        }
      } catch (e) {
        newTrack = null;
      }
    }

    if (!newTrack) {
      // Couldn't switch: restore the previous camera so video keeps working
      try {
        newTrack = await tryGet(oldDeviceId ? { deviceId: { exact: oldDeviceId } } : true);
      } catch (e) {
        toast.error("Camera is unavailable");
        return;
      }
      toast.error("Couldn't switch camera on this device");
    } else {
      const settingsFacing = newTrack.getSettings?.().facingMode;
      setFacingMode(settingsFacing || nextFacing);
    }

    newTrack.enabled = wasEnabled;
    stream.addTrack(newTrack);
    // The sender still holds the stopped track, so it is found by kind
    const videoSender =
      pcRef.current?.getSenders().find((sd) => sd.track?.kind === "video") ||
      pcRef.current?.getTransceivers?.().find((t) => t.receiver.track?.kind === "video")?.sender;
    try {
      await videoSender?.replaceTrack(newTrack);
    } catch (e) {
      console.error("replaceTrack failed", e);
    }
    setLocalStream(new MediaStream(stream.getTracks()));
  }, [facingMode]);

  // ---------- socket events ----------
  useEffect(() => {
    const onStarted = ({ callId }) => {
      const current = callRef.current;
      // Caller hung up before the server confirmed the call: cancel it
      if (!current || current.direction !== "outgoing" || current.status === "ended") {
        socket.emit(EV.CALL_END, { callId });
        return;
      }
      updateCall((c) => ({ ...c, callId }));
    };

    const onFailed = ({ reason }) => {
      toast.error(END_MESSAGES[reason] || "Call failed");
      finish(reason);
    };

    const onIncoming = ({ callId, type, from }) => {
      if (callRef.current) return; // already busy here
      updateCall({ callId, type, peer: from, direction: "incoming", status: "ringing" });
      playRingtone("incoming");
    };

    const onAccepted = async ({ callId }) => {
      const current = callRef.current;
      if (!current || current.callId !== callId || !localRef.current) return;
      stopRingtone();
      updateCall((c) => ({ ...c, status: "connecting" }));
      const pc = createPeer(localRef.current);
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        sendSignal({ type: "offer", sdp: pc.localDescription });
      } catch (e) {
        socket.emit(EV.CALL_END, { callId });
        finish("failed");
      }
    };

    const onSignal = async ({ callId, data }) => {
      const pc = pcRef.current;
      if (!pc || callRef.current?.callId !== callId) return;
      try {
        if (data.type === "offer") {
          await pc.setRemoteDescription(data.sdp);
          await flushIce();
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          sendSignal({ type: "answer", sdp: pc.localDescription });
        } else if (data.type === "answer") {
          await pc.setRemoteDescription(data.sdp);
          await flushIce();
        } else if (data.type === "candidate") {
          if (pc.remoteDescription) await pc.addIceCandidate(data.candidate);
          else pendingIce.current.push(data.candidate);
        } else if (data.type === "media-state") {
          setRemoteMedia({ audio: data.audio, video: data.video });
        }
      } catch (e) {
        console.error("Call signaling error", e);
      }
    };

    const onEnded = ({ callId, reason }) => {
      if (callRef.current?.callId !== callId) return;
      finish(reason);
    };

    const onHandledElsewhere = ({ callId }) => {
      if (callRef.current?.callId !== callId) return;
      cleanup();
      updateCall(null);
    };

    socket.on(EV.CALL_STARTED, onStarted);
    socket.on(EV.CALL_FAILED, onFailed);
    socket.on(EV.INCOMING_CALL, onIncoming);
    socket.on(EV.CALL_ACCEPTED, onAccepted);
    socket.on(EV.WEBRTC_SIGNAL, onSignal);
    socket.on(EV.CALL_ENDED, onEnded);
    socket.on(EV.CALL_HANDLED_ELSEWHERE, onHandledElsewhere);

    return () => {
      socket.off(EV.CALL_STARTED, onStarted);
      socket.off(EV.CALL_FAILED, onFailed);
      socket.off(EV.INCOMING_CALL, onIncoming);
      socket.off(EV.CALL_ACCEPTED, onAccepted);
      socket.off(EV.WEBRTC_SIGNAL, onSignal);
      socket.off(EV.CALL_ENDED, onEnded);
      socket.off(EV.CALL_HANDLED_ELSEWHERE, onHandledElsewhere);
    };
  }, [cleanup, createPeer, finish, sendSignal, socket, updateCall]);

  // Hang up if the user logs out / closes the app area
  useEffect(
    () => () => {
      const callId = callRef.current?.callId;
      if (callId) socket.emit(EV.CALL_END, { callId });
      cleanup();
      clearTimeout(endTimer.current);
    },
    [cleanup, socket]
  );

  const value = { call, startCall, inCall: !!call };

  return (
    <CallContext.Provider value={value}>
      {children}
      {call && (
        <CallScreen
          call={call}
          endMessage={END_MESSAGES[call.endReason] || "Call ended"}
          localStream={localStream}
          remoteStream={remoteStream}
          micOn={micOn}
          camOn={camOn}
          remoteMedia={remoteMedia}
          connectedAt={connectedAt}
          onAccept={acceptCall}
          onReject={rejectCall}
          onEnd={endCall}
          onToggleMic={toggleMic}
          onToggleCam={toggleCam}
          onFlipCamera={flipCamera}
          facingMode={facingMode}
        />
      )}
    </CallContext.Provider>
  );
};
