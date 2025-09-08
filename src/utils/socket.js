// client/src/utils/socket.js
import { io } from "socket.io-client";

let chatSocket;
let tttSocket;

// 🔹 Chat socket (default namespace)
export const getChatSocket = () => {
  if (!chatSocket) {
    const base = import.meta.env?.VITE_SERVER_URL || "http://localhost:3000";
    chatSocket = io(base, {
      withCredentials: true,
      transports: ["websocket"],
    });
  }
  return chatSocket;
};

// 🔹 TicTacToe socket (namespace /tictactoe)
export const getTttSocket = () => {
  if (!tttSocket) {
    const base = import.meta.env?.VITE_SERVER_URL || "http://localhost:3000";
    tttSocket = io(`${base}/tictactoe`, {
      withCredentials: true,
      transports: ["websocket"],
    });
  }
  return tttSocket;
};
