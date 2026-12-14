import React, { useState } from "react";
import "./ExpandableTile.css";
import Tile from "../tile/Tile";

export default function ExpandableTile({ content, expandedContent }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <div onClick={() => setIsOpen(true)} className="expandable-tile">
        <Tile content={content} />
      </div>

      {isOpen && (
        <div onClick={() => setIsOpen(false)} className="popup-window">
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="popup"
          >
            <p> more content coming soon, here's a link for the project though: </p>
            {expandedContent}
            <button type="button" className="close-button" onClick={() => setIsOpen(false)}>✕</button>
          </div>
        </div>
      )}
    </div>
  );
}
