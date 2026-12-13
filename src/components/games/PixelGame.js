import { useEffect, useState } from 'react';
import { inkRuns, pixelPack } from './pixelPuzzles';

const glyphs = ['◆', '✦', '●', '■'];
export default function PixelGame({ id, day, onFinish, draft, onDraft }) {
  const [pack] = useState(() => pixelPack(day));
  const [state, setState] = useState(() => draft || { round: 0, picks: [], ink: [], penalty: 0, started: Date.now() });
  const [message, setMessage] = useState('');
  const [flash, setFlash] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  const { round, picks, ink, penalty } = state;
  const signal = pack.signals[round];
  function change(fields) {
    const next = { ...state, ...fields }; setState(next); onDraft(next);
  }
  useEffect(() => {
    if (!playing) return;
    const timers = [];
    signal.forEach((pad, i) => {
      timers.push(setTimeout(() => setFlash(pad), 250 + i * 760));
      timers.push(setTimeout(() => setFlash(null), 770 + i * 760));
    });
    timers.push(setTimeout(() => { setPlaying(false); setSeen(true); setMessage('your turn.'); }, 250 + signal.length * 760));
    return () => timers.forEach(clearTimeout);
  }, [playing, signal]);
  function advance(detail) {
    if (id !== 'stamp-works' && round < 2) {
      change({ round: round + 1, picks: [] }); setMessage(detail); setSeen(false); return;
    }
    const elapsed = Math.max(1, Math.ceil((Date.now() - state.started) / 1000));
    const score = elapsed + penalty;
    const metric = Math.floor(score / 60) + ':' + String(score % 60).padStart(2, '0');
    change({ done: true });
    onFinish({ title: detail, primaryScore: score, displayMetric: metric, secondaryMetric: penalty + 's penalties', elapsedSeconds: elapsed, detail: 'finished in ' + metric + ' including ' + penalty + 's in penalties.', share: metric + ' · daily solved' });
  }
  function choose(i) { setMessage(''); change({ picks: picks.includes(i) ? picks.filter(v => v !== i) : [...picks, i] }); }
  if (state.done) return null;
  if (id === 'stamp-works') {
    const { stamp } = pack;
    function print() {
      const cells = stamp.grid.map((row, r) => row.map((_, c) => ink.includes(r * 5 + c) ? 1 : 0));
      const good = cells.every((row, r) => inkRuns(row) === stamp.rows[r]) && stamp.columns.every((clue, c) => inkRuns(cells.map(row => row[c])) === clue);
      if (good) advance(stamp.name + ' stamp printed'); else setMessage('check the highlighted edge clues. each group needs a gap.');
    }
    const rowDone = r => inkRuns(Array.from({ length: 5 }, (_, c) => Number(ink.includes(r * 5 + c)))) === stamp.rows[r];
    const colDone = c => inkRuns(Array.from({ length: 5 }, (_, r) => Number(ink.includes(r * 5 + c)))) === stamp.columns[c];
    return <div className="pixel-play"><div className="stamp-grid"><span />{stamp.columns.map((c, i) => <span key={i} className={'clue ' + (colDone(i) ? 'met' : '')}>{c.split(' ').join('\n')}</span>)}{stamp.rows.map((clue, r) => <div className="stamp-row" key={r}><span className={'clue ' + (rowDone(r) ? 'met' : '')}>{clue}</span>{stamp.grid[r].map((_, c) => { const i = r * 5 + c; return <button key={i} aria-label={'row ' + (r + 1) + ', column ' + (c + 1)} aria-pressed={ink.includes(i)} onClick={() => change({ ink: ink.includes(i) ? ink.filter(v => v !== i) : [...ink, i] })} />; })}</div>)}</div><button onClick={print}>print stamp</button><p role="status">{message}</p></div>;
  }
  if (id === 'lantern-call') {
    function tap(i) {
      const next = [...picks, i];
      if (i !== signal[picks.length]) { change({ picks: [], penalty: penalty + 5 }); setSeen(false); setMessage('missed signal. watch again (+5s).'); return; }
      if (next.length === signal.length) advance('signal received'); else change({ picks: next });
    }
    return <div className="pixel-play"><p>Signal {round + 1} / 3 · {signal.length} flashes</p><div className="lanterns">{glyphs.map((g, i) => <button key={g} aria-label={'lantern ' + (i + 1)} className={flash === i ? 'lit' : ''} disabled={playing || !seen} onClick={() => tap(i)}>{g}<small>{i + 1}</small></button>)}</div><p>{picks.length} / {signal.length} returned</p><button disabled={playing} onClick={() => { change({ picks: [], penalty: penalty + (seen ? 5 : 0) }); setPlaying(true); setMessage('watch the flashes.'); }}>{playing ? 'sending…' : seen ? 'replay (+5s)' : 'watch signal'}</button><p role="status">{message}</p></div>;
  }
  const word = id === 'word-spool';
  const puzzle = word ? pack.spool[round] : pack.orders[round];
  const tiles = word ? puzzle.parts : puzzle.weights;
  const count = word ? 3 : puzzle.count;
  const value = word ? picks.map(i => tiles[i]).join('') : picks.reduce((total, i) => total + tiles[i], 0);
  function check() {
    if (value === (word ? puzzle.word : puzzle.target)) advance(word ? 'word stitched' : 'order packed');
    else { setMessage('try another combination (+5s).'); change({ picks: [], penalty: penalty + 5 }); }
  }
  return <div className="pixel-play"><p>{word ? 'Spool' : 'Order'} {round + 1} / 3</p><h3>{word ? puzzle.clue : 'Pack ' + count + ' parcels weighing ' + puzzle.target + ' kg'}</h3><output>{word ? (value || '＿ ＿ ＿') : (value + ' / ' + puzzle.target + ' kg')}</output><div className="pixel-rack">{tiles.map((tile, i) => <button key={i} aria-pressed={picks.includes(i)} disabled={!picks.includes(i) && picks.length === count} onClick={() => choose(i)}>{tile}{!word && <small> kg</small>}</button>)}</div><div className="pixel-actions"><button disabled={!picks.length} onClick={() => change({ picks: picks.slice(0, -1) })}>Undo</button><button disabled={picks.length !== count} onClick={check}>{word ? 'check word' : 'weigh parcels'}</button></div><p role="status">{message}</p></div>;
}
