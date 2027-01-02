import { useRef } from "react";
import { X } from "lucide-react";
import "./ExpandableTile.css";

export default function ExpandableTile({ label, content, expandedContent, onSelect, selected }) {
  const dialog = useRef(null);

  return (
    <article className="expandable-tile" aria-current={selected ? "true" : undefined}>
      {content}
      <button
        type="button"
        className="expandable-trigger"
        aria-label={`View ${label}`}
        aria-haspopup="dialog"
        onClick={() => {
          onSelect();
          dialog.current.showModal();
        }}
      />
      <dialog
        ref={dialog}
        aria-label={label}
        className="tile-dialog"
        onClick={event => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="tile-dialog-body">
          <button type="button" aria-label="Close" className="close-button" onClick={() => dialog.current.close()}>
            <X size={21} />
          </button>
          {expandedContent}
        </div>
      </dialog>
    </article>
  );
}
