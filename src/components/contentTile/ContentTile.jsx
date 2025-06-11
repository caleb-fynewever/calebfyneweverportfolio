import React from "react";
import "./ContentTile.css"; // Import CSS file
import Tile from "../tiles/tile/Tile";

export default function ContentTile({ title, children }) {
  return (
    <Tile
      content={
        <>
          <h2 className="content-tile-title">{title}</h2>
          <div className="content-tile-body">{children}</div>
        </>
      }
    />
  );
}
