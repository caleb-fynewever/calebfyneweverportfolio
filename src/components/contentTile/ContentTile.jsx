import React from "react";
import "./ContentTile.css"; // Import CSS file

export default function ContentTile({ title, children }) {
  return (
    <div className="content-tile">
      <h2 className="content-tile-title">{title}</h2>
      <div className="content-tile-body">{children}</div>
    </div>
  );
}
