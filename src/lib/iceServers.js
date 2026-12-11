// Network helpers for WebRTC calls.
//
// STUN servers (free, public) let two devices discover how to reach each
// other. That works for most home/office/mobile networks.
//
// Some strict networks (certain mobile carriers, corporate firewalls) block
// direct connections; then a TURN relay is needed. Add your own free TURN
// server with these Vercel environment variables (comma-separated URLs):
//   VITE_TURN_URLS=turn:your-turn-host:3478,turns:your-turn-host:5349
//   VITE_TURN_USERNAME=...
//   VITE_TURN_CREDENTIAL=...
// Free options: self-hosted coturn (open source) or a free-tier TURN provider.

const STUN_SERVERS = [
  "stun:stun.l.google.com:19302",
  "stun:stun1.l.google.com:19302",
  "stun:stun.cloudflare.com:3478",
];

export const getIceServers = () => {
  const servers = [{ urls: STUN_SERVERS }];

  const turnUrls = (import.meta.env.VITE_TURN_URLS || "")
    .split(",")
    .map((u) => u.trim())
    .filter(Boolean);

  if (turnUrls.length) {
    servers.push({
      urls: turnUrls,
      username: import.meta.env.VITE_TURN_USERNAME || "",
      credential: import.meta.env.VITE_TURN_CREDENTIAL || "",
    });
  }
  return servers;
};

export const hasTurnServer = () => !!(import.meta.env.VITE_TURN_URLS || "").trim();
