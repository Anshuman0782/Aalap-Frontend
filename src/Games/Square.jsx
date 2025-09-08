// import React, { useState } from "react";
// import "./square.css";

// const circleSvg = (
//   <svg viewBox="0 0 24 24" fill="none">
//     <path
//       d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
//       stroke="#ffffff"
//       strokeWidth="2"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//     />
//   </svg>
// );

// const crossSvg = (
//   <svg viewBox="0 0 24 24" fill="none">
//     <path
//       d="M19 5L5 19M5.00001 5L19 19"
//       stroke="#fff"
//       strokeWidth="1.5"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//     />
//   </svg>
// );

// const Square = ({
//   gameState,
//   setGameState,
//   socket,
//   playingAs,
//   currentElement,
//   finishedArrayState,
//   finishedState,
//   id,
//   currentPlayer,
//   setCurrentPlayer,
// }) => {
//   const [icon, setIcon] = useState(null);

//   const clickOnSquare = () => {
//     if (playingAs !== currentPlayer) return;
//     if (finishedState) return;
//     if (currentElement === "circle" || currentElement === "cross") return;

//     const myCurrentPlayer = currentPlayer;
//     setIcon(myCurrentPlayer === "circle" ? circleSvg : crossSvg);

//     socket.emit("playerMoveFromClient", {
//       state: { id, sign: myCurrentPlayer },
//     });

//     setCurrentPlayer(currentPlayer === "circle" ? "cross" : "circle");

//     setGameState((prevState) => {
//       let newState = [...prevState];
//       const rowIndex = Math.floor(id / 3);
//       const colIndex = id % 3;
//       newState[rowIndex][colIndex] = myCurrentPlayer;
//       return newState;
//     });
//   };

//   return (
//     <div
//       onClick={clickOnSquare}
//       className={`square ${finishedState ? "not-allowed" : ""}
//       ${currentPlayer !== playingAs ? "not-allowed" : ""}
//        ${finishedArrayState.includes(id) ? finishedState + "-won" : ""}
//        ${finishedState && finishedState !== playingAs ? "grey-background" : ""}
//        `}
//     >
//       {currentElement === "circle"
//         ? circleSvg
//         : currentElement === "cross"
//         ? crossSvg
//         : icon}
//     </div>
//   );
// };

// export default Square;


// Square.jsx
import React, { useState } from "react";
import "./square.css";

const circleSvg = (
  <svg viewBox="0 0 24 24" fill="none">
    <path
      d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
      stroke="#ffffff"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const crossSvg = (
  <svg viewBox="0 0 24 24" fill="none">
    <path
      d="M19 5L5 19M5.00001 5L19 19"
      stroke="#fff"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Square = ({
  gameState,
  setGameState,
  socket,
  playingAs,
  currentElement,
  finishedArrayState,
  finishedState,
  id,
  currentPlayer,
  setCurrentPlayer,
}) => {
  // local icon is only used for instantaneous local render — remount on newGame clears this
  const [icon, setIcon] = useState(null);

  const clickOnSquare = () => {
    if (!socket) return;
    if (playingAs !== currentPlayer) return;
    if (finishedState) return;
    if (currentElement === "circle" || currentElement === "cross") return;

    const mySign = currentPlayer;
    setIcon(mySign === "circle" ? circleSvg : crossSvg);

    socket.emit("playerMoveFromClient", {
      state: { id, sign: mySign },
    });

    setCurrentPlayer((prev) => (prev === "circle" ? "cross" : "circle"));

    setGameState((prevState) => {
      const newState = prevState.map((r) => [...r]);
      const rowIndex = Math.floor(id / 3);
      const colIndex = id % 3;
      newState[rowIndex][colIndex] = mySign;
      return newState;
    });
  };

  return (
    <div
      onClick={clickOnSquare}
      className={`square ${finishedState ? "not-allowed" : ""} ${
        currentPlayer !== playingAs ? "not-allowed" : ""
      } ${finishedArrayState.includes(id) ? finishedState + "-won" : ""} ${
        finishedState && finishedState !== playingAs ? "grey-background" : ""
      }`}
    >
      {currentElement === "circle" ? circleSvg : currentElement === "cross" ? crossSvg : icon}
    </div>
  );
};

export default Square;
