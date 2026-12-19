const art = {
  'stamp-works': ['001100', '011110', '111111', '011110', '001100'],
  'word-spool': ['111111', '011110', '010010', '011110', '111111'],
  'lantern-call': ['001100', '010010', '111111', '011110', '010010', '011110', '111111'],
  'parcel-scale': ['001100', '111111', '101101', '111111', '001100', '011110'],
  'ridge-run': ['001100', '001110', '111100', '011110', '001010', '010001'],
};
export default function GameCover({ id }) {
  return (
    <div className="preview-art pixel-cover" aria-hidden="true">
      <div>
        {art[id].flatMap((row, r) => [...row].map((p, c) => <i key={r * 6 + c} style={{ opacity: Number(p) }} />))}
      </div>
    </div>
  );
}
