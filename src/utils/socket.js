// // client/src/utils/socket.js
// import { io } from "socket.io-client";

// let chatSocket;
// let tttSocket;

// // 🔹 Chat socket (default namespace)
// export const getChatSocket = () => {
//   if (!chatSocket) {
//     const base = import.meta.env?.VITE_SERVER_URL || "http://localhost:3000";
//     chatSocket = io(base, {
//       withCredentials: true,
//       transports: ["websocket"],
//     });
//   }
//   return chatSocket;
// };

// // 🔹 TicTacToe socket (namespace /tictactoe)
// export const getTttSocket = () => {
//   if (!tttSocket) {
//     const base = import.meta.env?.VITE_SERVER_URL || "http://localhost:3000";
//     tttSocket = io(`${base}/tictactoe`, {
//       withCredentials: true,
//       transports: ["websocket"],
//     });
//   }
//   return tttSocket;
// };


import { io } from "socket.io-client";

// Server URL without a trailing slash. A trailing "/" would turn
// "/tictactoe" into "//tictactoe", which the server rejects as an
// invalid namespace (the page then stays on "Connecting…" forever).
export const getServerBase = () =>
  (import.meta.env?.VITE_SERVER || window.location.origin)
    .trim()
    .replace(/\/+$/, "");

const gameSockets = {};

// One shared socket per game namespace, e.g. "/tictactoe"
export const getGameSocket = (namespace) => {
  if (!gameSockets[namespace]) {
    gameSockets[namespace] = io(`${getServerBase()}${namespace}`, {
      withCredentials: true,
      // Polling first, then upgrade: works behind more proxies/networks
      transports: ["polling", "websocket"],
      reconnectionDelayMax: 5000,
    });
  }
  return gameSockets[namespace];
};

export const getTttSocket = () => getGameSocket("/tictactoe");
export const getFourInARowSocket = () => getGameSocket("/fourinarow");
