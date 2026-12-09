

// TicTacToeGame.jsx
import React, { useState, useEffect } from "react";
import "./ttt.css";
import Square from "./Square";
import { getTttSocket } from "../utils/socket";
import Swal from "sweetalert2";

const INITIAL_BOARD = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
];

const TicTacToeGame = () => {
  const [gameState, setGameState] = useState(INITIAL_BOARD);
  const [currentPlayer, setCurrentPlayer] = useState("circle");
  const [finishedState, setFinishedState] = useState(false);
  const [finishedArrayState, setFinishedArrayState] = useState([]);

  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [connectError, setConnectError] = useState(null);

  const [playerName, setPlayerName] = useState("");
  const [opponentName, setOpponentName] = useState(null);
  const [playingAs, setPlayingAs] = useState(null);

  // UI mode: 'menu' | 'waiting' | 'inGame'
  const [mode, setMode] = useState("menu");
  const [createdRoomCode, setCreatedRoomCode] = useState(null);
  const [waitingForOpponent, setWaitingForOpponent] = useState(false);

  // rematch state
  const [waitingRematch, setWaitingRematch] = useState(false);

  // bump this to force squares to remount (clears their internal icon state)
  const [gameVersion, setGameVersion] = useState(0);

  const resetGameLocal = () => {
    setGameState(INITIAL_BOARD);
    setCurrentPlayer("circle");
    setFinishedState(false);
    setFinishedArrayState([]);
    setWaitingRematch(false);
    setGameVersion((v) => v + 1);
  };

  const checkWinner = () => {
    // row check
    for (let row = 0; row < gameState.length; row++) {
      if (
        gameState[row][0] === gameState[row][1] &&
        gameState[row][1] === gameState[row][2]
      ) {
        setFinishedArrayState([row * 3 + 0, row * 3 + 1, row * 3 + 2]);
        return gameState[row][0];
      }
    }

    // col
    for (let col = 0; col < gameState.length; col++) {
      if (
        gameState[0][col] === gameState[1][col] &&
        gameState[1][col] === gameState[2][col]
      ) {
        setFinishedArrayState([0 * 3 + col, 1 * 3 + col, 2 * 3 + col]);
        return gameState[0][col];
      }
    }

    // diagonals
    if (
      gameState[0][0] === gameState[1][1] &&
      gameState[1][1] === gameState[2][2]
    )
      return gameState[0][0];
    if (
      gameState[0][2] === gameState[1][1] &&
      gameState[1][1] === gameState[2][0]
    )
      return gameState[0][2];

    // draw
    const isDraw = gameState.flat().every((e) => e === "circle" || e === "cross");
    if (isDraw) return "draw";
    return null;
  };

  useEffect(() => {
    const winner = checkWinner();
    if (winner) setFinishedState(winner);
  }, [gameState]);

  // create socket once and attach listeners
  useEffect(() => {
    const s = getTttSocket();
    setSocket(s);

    // The socket is shared, so it may already be connected when this page
    // opens again; in that case "connect" will not fire a second time.
    setConnected(s.connected);
    if (!s.connected) s.connect();

    s.on("connect", () => {
      setConnected(true);
      setConnectError(null);
    });

    s.on("connect_error", (err) => {
      setConnectError(err?.message || "Unable to reach game server");
    });

    s.on("disconnect", () => {
      setConnected(false);
      // An unfinished match cannot continue after a dropped connection
      setMode("menu");
    });

    s.on("OpponentNotFound", () => {
      // queued for quick match
      setWaitingForOpponent(true);
      setMode("waiting");
    });

    s.on("OpponentFound", (data) => {
      setPlayingAs(data.playingAs);
      setOpponentName(data.opponentName);
      setMode("inGame");
      setWaitingForOpponent(false);
      // ensure board reset when match begins
      resetGameLocal();
    });

    s.on("roomCreated", ({ code }) => {
      setCreatedRoomCode(code);
      setMode("waiting");
      setWaitingForOpponent(false);
    });

    s.on("roomJoinedWaiting", ({ code }) => {
      setCreatedRoomCode(code);
      setMode("waiting");
      setWaitingForOpponent(false);
    });

    s.on("roomJoinError", ({ message }) => {
      Swal.fire("Unable to join", message || "Failed to join room", "error");
    });

    s.on("playerMoveFromServer", (data) => {
      const id = data.state.id;
      setGameState((prev) => {
        const copy = prev.map((r) => [...r]);
        const rowIndex = Math.floor(id / 3);
        const colIndex = id % 3;
        copy[rowIndex][colIndex] = data.state.sign;
        return copy;
      });
      setCurrentPlayer((prev) => (data.state.sign === "circle" ? "cross" : "circle"));
    });

    s.on("opponentLeftMatch", () => {
      setFinishedState("opponentLeftMatch");
    });

    // rematch flow: opponent receives offer
    s.on("rematchOffer", async ({ from }) => {
      const result = await Swal.fire({
        title: `${from || "Opponent"} wants to play again`,
        text: "Accept rematch?",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Accept",
        cancelButtonText: "Decline",
      });
      s.emit("playAgainResponse", { accept: result.isConfirmed });
      // if accepted, server will emit 'newGame' to both
    });

    // ack to requester while they wait
    s.on("waitingForRematch", () => {
      setWaitingRematch(true);
      Swal.fire({
        title: "Waiting...",
        text: "Waiting for opponent to accept rematch",
        didOpen: () => {
          Swal.showLoading();
        },
        allowOutsideClick: false,
        showConfirmButton: false,
      });
    });

    s.on("rematchDeclined", () => {
      setWaitingRematch(false);
      Swal.close();
      Swal.fire("Declined", "Opponent declined rematch", "info");
    });

    s.on("newGame", () => {
      // reset UI
      resetGameLocal();
      Swal.close();
      setWaitingRematch(false);
    });

    return () => {
      s.off("connect");
      s.off("connect_error");
      s.off("disconnect");
      s.off("OpponentNotFound");
      s.off("OpponentFound");
      s.off("roomCreated");
      s.off("roomJoinedWaiting");
      s.off("roomJoinError");
      s.off("playerMoveFromServer");
      s.off("opponentLeftMatch");
      s.off("rematchOffer");
      s.off("waitingForRematch");
      s.off("rematchDeclined");
      s.off("newGame");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- UI actions ---

  const takePlayerName = async (title = "Enter your name") => {
    const res = await Swal.fire({
      title,
      input: "text",
      inputPlaceholder: "Your name",
      showCancelButton: true,
      inputValidator: (v) => (!v ? "Enter a name" : undefined),
    });
    return res;
  };

  const startQuickMatch = async () => {
    if (!socket) return;
    const res = await takePlayerName("Enter your name to Quick Match");
    if (!res.isConfirmed) return;
    setPlayerName(res.value);
    socket.emit("request_to_play", { playerName: res.value });
    setMode("waiting");
    setWaitingForOpponent(true);
  };

  const createRoom = async () => {
    if (!socket) return;
    const res = await takePlayerName("Enter your name to Create Room");
    if (!res.isConfirmed) return;
    setPlayerName(res.value);
    setCreatedRoomCode(null);
    socket.emit("createRoom", { playerName: res.value });
    setMode("waiting");
  };

  const joinRoom = async () => {
    if (!socket) return;
    const res = await takePlayerName("Enter your name to Join Room");
    if (!res.isConfirmed) return;

    const codeRes = await Swal.fire({
      title: "Enter Room Code",
      input: "text",
      inputPlaceholder: "ABC123",
      showCancelButton: true,
      inputValidator: (v) => (!v ? "Enter code" : undefined),
    });
    if (!codeRes.isConfirmed) return;
    setPlayerName(res.value);
    socket.emit("joinRoom", { playerName: res.value, code: codeRes.value.toUpperCase() });
    setMode("waiting");
  };

  const handlePlayAgain = () => {
    if (!socket) return;
    setWaitingRematch(true);
    socket.emit("playAgainRequest");
  };

  // Render
  if (!connected) {
    return (
      <div className="main-div">
        <div>Connecting to game server…</div>
        {connectError && (
          <div style={{ marginTop: 8, opacity: 0.75, fontSize: 14 }}>
            Still trying ({connectError}). The server may be waking up, this can
            take up to a minute.
          </div>
        )}
      </div>
    );
  }

  if (mode === "menu") {
    return (
      <div className="main-div">
        <h1 className="game-heading water-background">Tic Tac Toe</h1>
        <div style={{ display: "flex", flexDirection: "row", gap: 12, marginTop: 16 }}>
          <button className="playOnline" onClick={startQuickMatch}>
            Quick Match
          </button>
          <button className="btn-secondary" onClick={createRoom}>
            Create Room
          </button>
          <button className="btn-secondary" onClick={joinRoom}>
            Join Room
          </button>
        </div>
      </div>
    );
  }

  if (mode === "waiting") {
    return (
      <div className="waiting">
        <div className="waiting-inner">
          {createdRoomCode ? (
            <>
              <p>Share this code with your friend:</p>
              <div className="room-code">{createdRoomCode}</div>
              <button
                className="play-again-btn"
                onClick={() => {
                  navigator.clipboard.writeText(createdRoomCode || "");
                  Swal.fire("Copied!", "Room code copied to clipboard.", "success");
                }}
              >
                Copy Code
              </button>
            </>
          ) : (
            <p>
              Waiting for opponent<span className="dots"></span>
            </p>
          )}

          <button
            className="link-btn"
            onClick={() => {
              setMode("menu");
              setCreatedRoomCode(null);
            }}
          >
            ← Back to Menu
          </button>
        </div>
      </div>
    );
  }

  // inGame
  return (
    <div className="main-div">
      <div className="move-detection">
        <div
          className={`left ${currentPlayer === playingAs ? "current-move-" + currentPlayer : ""}`}
        >
          {playerName || "You"}
        </div>
        <div
          className={`right ${currentPlayer !== playingAs ? "current-move-" + currentPlayer : ""}`}
        >
          {opponentName || "Opponent"}
        </div>
      </div>

      <div>
        <h1 className="game-heading water-background">
       Tic Tac Toe   {/* Tic Tac Toe {createdRoomCode ? `• Room ${createdRoomCode}` : ""} */}
        </h1>

        <div className="square-wrapper">
          {gameState.map((arr, rowIndex) =>
            arr.map((e, colIndex) => (
              <Square
                socket={socket}
                playingAs={playingAs}
                gameState={gameState}
                finishedArrayState={finishedArrayState}
                finishedState={finishedState}
                currentPlayer={currentPlayer}
                setCurrentPlayer={setCurrentPlayer}
                setGameState={setGameState}
                id={rowIndex * 3 + colIndex}
                key={`${rowIndex * 3 + colIndex}-${gameVersion}`} // remounts on new game
                currentElement={e}
              />
            ))
          )}
        </div>

        {finishedState && finishedState !== "opponentLeftMatch" && finishedState !== "draw" && (
          <h3 className="finished-state">
            {finishedState === playingAs ? "You " : finishedState} won the game
          </h3>
        )}
        {finishedState && finishedState !== "opponentLeftMatch" && finishedState === "draw" && (
          <h3 className="finished-state">It's a Draw</h3>
        )}

        {!finishedState && opponentName && <h2>You are playing against {opponentName}</h2>}
        {finishedState && finishedState === "opponentLeftMatch" && (
          <>
            <h2>You won the match, Opponent has left</h2>
            <button
              className="link-btn"
              onClick={() => {
                setMode("menu");
                setOpponentName(null);
                setPlayingAs(null);
              }}
            >
              ← Back to Menu
            </button>
          </>
        )}

        {finishedState && finishedState !== "opponentLeftMatch" && (
          <>
            {!waitingRematch && (
              <button className="play-again-btn" onClick={handlePlayAgain}>
                Play Again
              </button>
            )}
            {waitingRematch && <h3 className="finished-state">Waiting for opponent…</h3>}
          </>
        )}
      </div>
    </div>
  );
};

export default TicTacToeGame;
