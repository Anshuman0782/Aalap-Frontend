import React from "react";
import TicTacToeGame from "../Games/TicTacToeGame";
import Header from "../components/layout/Header";

export default function TicTacToePage() {
  return (
    <>
    <Header />
    <div style={{ display: "flex", justifyContent: "center" }}>
      <TicTacToeGame />
    </div>
    </>
  );
}
