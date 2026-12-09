import React from "react";
import Header from "../components/layout/Header";
import FourInARowGame from "../Games/FourInARowGame";

export default function FourInARowPage() {
  return (
    <>
      <Header />
      <div style={{ display: "flex", justifyContent: "center", padding: "0 0.5rem" }}>
        <FourInARowGame />
      </div>
    </>
  );
}
