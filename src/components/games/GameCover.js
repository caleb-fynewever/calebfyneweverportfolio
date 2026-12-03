// Small illustrations of the mechanics, deliberately independent of today's answers.
export default function GameCover({ id }) {
  let art;
  if (id === 'trailhead') {
    art = <div className="cover-trail">⚑</div>;
  } else if (id === 'beacon-field') {
    art = <div className="cover-radar"><b>✦</b><i>2</i><i>1</i></div>;
  } else if (id === 'letterlift') {
    art = <div className="cover-notes"><i /><i /><i /><b>A</b></div>;
  } else {
    art = <div className="cover-receipt"><i /><i /><i /><strong>Σ</strong></div>;
  }
  return <div className="preview-art" aria-hidden="true">{art}</div>;
}
