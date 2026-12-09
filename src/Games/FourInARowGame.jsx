import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { keyframes } from "@emotion/react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { getFourInARowSocket } from "../utils/socket";

const ROWS = 6;
const COLS = 7;
const CELL = "min(11vw, 64px)";

const COLORS = {
  1: { main: "#ff6b6b", glow: "rgba(255,107,107,0.6)", name: "Coral" },
  2: { main: "#ffd43b", glow: "rgba(255,212,59,0.6)", name: "Gold" },
};

const drop = keyframes`
  0% { transform: translateY(var(--drop-from)); }
  70% { transform: translateY(0); }
  85% { transform: translateY(-8%); }
  100% { transform: translateY(0); }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(0.82); }
`;

const PANEL = {
  background: "linear-gradient(160deg, #1e1e3f 0%, #2c2c54 55%, #474787 100%)",
  borderRadius: "20px",
  boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
  color: "white",
};

const Disc = ({ player, size = CELL, ghost = false }) => (
  <Box
    sx={{
      width: size,
      height: size,
      borderRadius: "50%",
      bgcolor: COLORS[player].main,
      opacity: ghost ? 0.35 : 1,
      boxShadow: `inset 0 -5px 0 rgba(0,0,0,0.18), 0 0 14px ${COLORS[player].glow}`,
      flexShrink: 0,
    }}
  />
);

const FourInARowGame = () => {
  const { user } = useSelector((state) => state.auth);
  const socket = useMemo(() => getFourInARowSocket(), []);

  const [connected, setConnected] = useState(socket.connected);
  const [screen, setScreen] = useState("menu"); // menu | waiting | game
  const [roomCode, setRoomCode] = useState(null);
  const [joinCode, setJoinCode] = useState("");
  const [game, setGame] = useState(null);
  const [hoverCol, setHoverCol] = useState(null);
  const [rematchState, setRematchState] = useState(null); // waiting | offered
  const [opponentLeft, setOpponentLeft] = useState(false);

  const myName = user?.name || "Player";

  useEffect(() => {
    if (!socket.connected) socket.connect();

    const onConnect = () => setConnected(true);
    const onDisconnect = () => {
      setConnected(false);
      setScreen("menu");
      setGame(null);
    };
    const onWaiting = ({ code }) => {
      setRoomCode(code);
      setScreen("waiting");
    };
    const onStart = (state) => {
      setGame(state);
      setRoomCode(state.code);
      setScreen("game");
      setRematchState(null);
      setOpponentLeft(false);
    };
    const onState = (state) => setGame(state);
    const onJoinError = ({ message }) => {
      toast.error(message);
      setScreen("menu");
    };
    const onOpponentLeft = () => setOpponentLeft(true);
    const onRematchOffer = () => setRematchState("offered");
    const onRematchWaiting = () => setRematchState("waiting");

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("waiting", onWaiting);
    socket.on("start", onStart);
    socket.on("state", onState);
    socket.on("joinError", onJoinError);
    socket.on("opponentLeft", onOpponentLeft);
    socket.on("rematchOffer", onRematchOffer);
    socket.on("rematchWaiting", onRematchWaiting);

    return () => {
      socket.emit("leave");
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("waiting", onWaiting);
      socket.off("start", onStart);
      socket.off("state", onState);
      socket.off("joinError", onJoinError);
      socket.off("opponentLeft", onOpponentLeft);
      socket.off("rematchOffer", onRematchOffer);
      socket.off("rematchWaiting", onRematchWaiting);
    };
  }, [socket]);

  const backToMenu = () => {
    socket.emit("leave");
    setScreen("menu");
    setGame(null);
    setRoomCode(null);
    setOpponentLeft(false);
    setRematchState(null);
  };

  const quickMatch = () => socket.emit("quickMatch", { name: myName });
  const createRoom = () => socket.emit("createRoom", { name: myName });
  const joinRoom = () => {
    if (!joinCode.trim()) return toast.error("Enter a room code");
    socket.emit("joinRoom", { name: myName, code: joinCode.trim() });
  };

  // ---------- Screens ----------

  if (!connected) {
    return (
      <Stack alignItems="center" spacing={2} sx={{ ...PANEL, p: 5, mt: 4 }}>
        <CircularProgress sx={{ color: COLORS[2].main }} />
        <Typography>Connecting to game server…</Typography>
        <Typography variant="caption" sx={{ opacity: 0.7 }}>
          If the server was asleep, this can take up to a minute.
        </Typography>
      </Stack>
    );
  }

  if (screen === "menu") {
    return (
      <Stack
        alignItems="center"
        spacing={3}
        sx={{ ...PANEL, p: { xs: 3, sm: 5 }, mt: 4, width: "min(92vw, 460px)" }}
      >
        <Stack direction="row" spacing={1}>
          {[1, 2, 1, 2].map((p, i) => (
            <Disc key={i} player={p} size="28px" />
          ))}
        </Stack>
        <Typography variant="h4" fontWeight={800} textAlign="center">
          Four in a Row
        </Typography>
        <Typography textAlign="center" sx={{ opacity: 0.8 }}>
          Drop your discs and connect four in a line: across, down or
          diagonally. Outsmart your friend before they block you!
        </Typography>

        <Button
          fullWidth
          size="large"
          variant="contained"
          onClick={quickMatch}
          sx={{ bgcolor: COLORS[1].main, "&:hover": { bgcolor: "#fa5252" }, fontWeight: 700 }}
        >
          Quick Match
        </Button>
        <Button
          fullWidth
          size="large"
          variant="outlined"
          onClick={createRoom}
          sx={{ color: "white", borderColor: "rgba(255,255,255,0.5)", fontWeight: 700 }}
        >
          Create Private Room
        </Button>

        <Stack direction="row" spacing={1} width="100%">
          <TextField
            size="small"
            placeholder="Room code"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && joinRoom()}
            inputProps={{ maxLength: 6, style: { letterSpacing: 4, fontWeight: 700 } }}
            sx={{
              flex: 1,
              bgcolor: "rgba(255,255,255,0.1)",
              borderRadius: 1,
              input: { color: "white" },
            }}
          />
          <Button
            variant="contained"
            onClick={joinRoom}
            sx={{ bgcolor: COLORS[2].main, color: "#1e1e3f", fontWeight: 700, "&:hover": { bgcolor: "#fcc419" } }}
          >
            Join
          </Button>
        </Stack>
      </Stack>
    );
  }

  if (screen === "waiting") {
    return (
      <Stack
        alignItems="center"
        spacing={2.5}
        sx={{ ...PANEL, p: { xs: 3, sm: 5 }, mt: 4, width: "min(92vw, 420px)" }}
      >
        <CircularProgress sx={{ color: COLORS[1].main }} />
        {roomCode ? (
          <>
            <Typography>Share this code with your friend</Typography>
            <Typography
              variant="h3"
              fontWeight={800}
              sx={{ letterSpacing: 6, color: COLORS[2].main }}
            >
              {roomCode}
            </Typography>
            <Button
              variant="outlined"
              sx={{ color: "white", borderColor: "rgba(255,255,255,0.5)" }}
              onClick={() => {
                navigator.clipboard?.writeText(roomCode);
                toast.success("Room code copied");
              }}
            >
              Copy code
            </Button>
          </>
        ) : (
          <Typography>Looking for an opponent…</Typography>
        )}
        <Button onClick={backToMenu} sx={{ color: "rgba(255,255,255,0.75)" }}>
          ← Back to menu
        </Button>
      </Stack>
    );
  }

  // ---------- Game ----------
  if (!game) return null;

  const { board, turn, winner, winningCells, lastMove, scores, players, you } = game;
  const opp = you === 1 ? 2 : 1;
  const myTurn = !winner && turn === you && !opponentLeft;
  const isWinning = (r, c) => winningCells?.some(([wr, wc]) => wr === r && wc === c);
  const columnFull = (c) => board[0][c] !== 0;

  let statusText;
  if (opponentLeft) statusText = "Your opponent left the game";
  else if (winner === "draw") statusText = "It's a draw!";
  else if (winner === you) statusText = "You win! 🎉";
  else if (winner) statusText = `${players[opp]} wins this round`;
  else statusText = myTurn ? "Your turn" : `${players[opp]}'s turn…`;

  const PlayerTag = ({ seat, label }) => (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.2}
      sx={{
        px: 1.5,
        py: 1,
        borderRadius: "14px",
        bgcolor: !winner && turn === seat ? "rgba(255,255,255,0.14)" : "transparent",
        outline: !winner && turn === seat ? `2px solid ${COLORS[seat].main}` : "none",
        transition: "all 0.25s",
        minWidth: 0,
      }}
    >
      <Disc player={seat} size="22px" />
      <Stack sx={{ minWidth: 0 }}>
        <Typography noWrap fontWeight={700} fontSize="0.95rem">
          {label}
        </Typography>
        <Typography variant="caption" sx={{ opacity: 0.75 }}>
          Wins: {scores[seat]}
        </Typography>
      </Stack>
    </Stack>
  );

  return (
    <Stack alignItems="center" spacing={2} sx={{ mt: 3, mb: 4 }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ ...PANEL, px: 2, py: 1, width: `calc(${CELL} * 7 + 4rem)`, maxWidth: "96vw" }}
      >
        <PlayerTag seat={you} label={`${players[you] || "You"} (you)`} />
        <Typography fontWeight={800} sx={{ opacity: 0.6 }}>
          VS
        </Typography>
        <PlayerTag seat={opp} label={players[opp] || "Opponent"} />
      </Stack>

      <Typography
        variant="h6"
        fontWeight={700}
        sx={{ color: winner === you ? "#51cf66" : "text.primary", minHeight: 32 }}
      >
        {statusText}
      </Typography>

      {/* Board */}
      <Box
        onMouseLeave={() => setHoverCol(null)}
        sx={{
          ...PANEL,
          p: "0.75rem",
          display: "grid",
          gridTemplateColumns: `repeat(${COLS}, ${CELL})`,
          gap: "0.5rem",
          position: "relative",
        }}
      >
        {Array.from({ length: COLS }).map((_, c) => (
          <Box
            key={c}
            onMouseEnter={() => setHoverCol(c)}
            onClick={() => myTurn && !columnFull(c) && socket.emit("dropDisc", { col: c })}
            sx={{
              display: "grid",
              gridTemplateRows: `repeat(${ROWS + 1}, ${CELL})`,
              gap: "0.5rem",
              cursor: myTurn && !columnFull(c) ? "pointer" : "default",
              borderRadius: "12px",
              bgcolor:
                myTurn && hoverCol === c && !columnFull(c)
                  ? "rgba(255,255,255,0.07)"
                  : "transparent",
              transition: "background-color 0.15s",
            }}
          >
            {/* Preview disc above the column */}
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
              {myTurn && hoverCol === c && !columnFull(c) && <Disc player={you} ghost />}
            </Box>

            {Array.from({ length: ROWS }).map((_, r) => {
              const cell = board[r][c];
              const isLast = lastMove && lastMove.row === r && lastMove.col === c;
              return (
                <Box
                  key={r}
                  sx={{
                    width: CELL,
                    height: CELL,
                    borderRadius: "50%",
                    bgcolor: "rgba(10,10,30,0.55)",
                    boxShadow: "inset 0 4px 10px rgba(0,0,0,0.5)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "visible",
                  }}
                >
                  {cell !== 0 && (
                    <Box
                      sx={{
                        "--drop-from": `calc(-${r + 1} * (${CELL} + 0.5rem))`,
                        animation: isLast
                          ? `${drop} 0.45s ease-in`
                          : isWinning(r, c)
                          ? `${pulse} 0.9s ease-in-out infinite`
                          : "none",
                        borderRadius: "50%",
                        outline: isWinning(r, c) ? "3px solid white" : "none",
                        outlineOffset: "2px",
                      }}
                    >
                      <Disc player={cell} />
                    </Box>
                  )}
                </Box>
              );
            })}
          </Box>
        ))}
      </Box>

      {/* Round over */}
      {(winner || opponentLeft) && (
        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" justifyContent="center">
          {!opponentLeft && rematchState === "offered" && (
            <Typography fontWeight={600}>{players[opp]} wants a rematch!</Typography>
          )}
          {!opponentLeft && rematchState !== "waiting" && (
            <Button
              variant="contained"
              onClick={() => socket.emit("rematch")}
              sx={{ bgcolor: COLORS[1].main, fontWeight: 700, "&:hover": { bgcolor: "#fa5252" } }}
            >
              {rematchState === "offered" ? "Accept rematch" : "Play again"}
            </Button>
          )}
          {rematchState === "waiting" && !opponentLeft && (
            <Typography sx={{ opacity: 0.75 }}>Waiting for {players[opp]}…</Typography>
          )}
          <Button variant="outlined" onClick={backToMenu}>
            Leave
          </Button>
        </Stack>
      )}

      {!winner && !opponentLeft && (
        <Button size="small" onClick={backToMenu} sx={{ opacity: 0.7 }}>
          Leave game
        </Button>
      )}
    </Stack>
  );
};

export default FourInARowGame;
