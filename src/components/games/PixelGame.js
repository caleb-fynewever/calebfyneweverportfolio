import { useState } from 'react';
import { inkRuns, pixelPack } from './pixelPuzzles';

export default function PixelGame({ id, day, onFinish, draft, onDraft }) {
  const [pack] = useState(() => pixelPack(day));
  const [state, setState] = useState(() => draft || { round: 0, picks: [], ink: [], penalty: 0, started: Date.now() });
  const [message, setMessage] = useState('');
  const { round, picks, ink, penalty } = state;

  function change(fields) {
    const next = { ...state, ...fields };
    setState(next);
    onDraft(next);
  }

  function advance(title) {
    if (id === 'word-spool' && round < pack.spool.length - 1) {
      change({ round: round + 1, picks: [] });
      setMessage('Word stitched.');
      return;
    }
    const elapsed = Math.max(1, Math.ceil((Date.now() - state.started) / 1000));
    const score = elapsed + penalty;
    const metric = Math.floor(score / 60) + ':' + String(score % 60).padStart(2, '0');
    change({ done: true });
    onFinish({
      title, primaryScore: score, displayMetric: metric, secondaryMetric: penalty + 's penalties',
      elapsedSeconds: elapsed, share: metric + ' · daily solved',
    });
  }

  if (state.done) return null;
  if (id === 'stamp-works') {
    const { stamp } = pack;
    const cells = stamp.grid.map((row, r) => row.map((_, c) => Number(ink.includes(r * 5 + c))));
    const rows = stamp.rows.map((clue, r) => inkRuns(cells[r]) === clue);
    const columns = stamp.columns.map((clue, c) => inkRuns(cells.map(row => row[c])) === clue);
    const matched = [...rows, ...columns].filter(Boolean).length;

    function print() {
      if (matched === 10) advance('stamp printed');
      else setMessage('Check the clues that still need a match.');
    }

    return (
      <div className="game-stage">
        <div className="arcade-hud"><span>5 × 5 stamp</span><strong>{matched} / 10 clues matched</strong></div>
        <div className="stage-body">
          <div className="stamp-grid">
            <span />
            {stamp.columns.map((clue, i) => (
              <span key={i} className={'clue ' + (columns[i] ? 'met' : '')}>{clue.split(' ').join('\n')}</span>
            ))}
            {stamp.rows.map((clue, r) => (
              <div className="stamp-row" key={r}>
                <span className={'clue ' + (rows[r] ? 'met' : '')}>{clue}</span>
                {cells[r].map((filled, c) => {
                  const i = r * 5 + c;
                  return <button key={i} aria-label={'row ' + (r + 1) + ', column ' + (c + 1)}
                    aria-pressed={Boolean(filled)} onClick={() => {
                      setMessage('');
                      change({ ink: filled ? ink.filter(v => v !== i) : [...ink, i] });
                    }} />;
                })}
              </div>
            ))}
          </div>
          <button className="game-primary" onClick={print}>print stamp</button>
          <p className="stage-feedback" role="status">{message}</p>
        </div>
      </div>
    );
  }

  const { clue, parts: tiles, word } = pack.spool[round];
  const value = picks.map(i => tiles[i]).join('');

  function choose(i) {
    setMessage('');
    change({ picks: picks.includes(i) ? picks.filter(v => v !== i) : [...picks, i] });
  }

  function check() {
    if (value === word) advance('spool complete');
    else {
      setMessage('Try another combination (+5s).');
      change({ picks: [], penalty: penalty + 5 });
    }
  }

  return (
    <div className="game-stage">
      <div className="arcade-hud"><span>word {round + 1} / {pack.spool.length}</span><strong>+{penalty}s penalty</strong></div>
      <div className="stage-body">
        <h3>{clue}</h3>
        <output className="spool-slots" aria-label="Your word">
          {[0, 1, 2].map(slot => <span key={slot}>{tiles[picks[slot]] || '··'}</span>)}
        </output>
        <div className="pixel-rack">
          {tiles.map((tile, i) => (
            <button key={i} aria-pressed={picks.includes(i)} disabled={!picks.includes(i) && picks.length === 3}
              onClick={() => choose(i)}>{tile}</button>
          ))}
        </div>
        <div className="stage-actions">
          <button className="game-secondary" disabled={!picks.length} onClick={() => change({ picks: picks.slice(0, -1) })}>Undo</button>
          <button className="game-primary" disabled={picks.length !== 3} onClick={check}>check word</button>
        </div>
        <p className="stage-feedback" role="status">{message}</p>
      </div>
    </div>
  );
}
