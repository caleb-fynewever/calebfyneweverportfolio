import { db, runKey, useAccount } from './GameAccount';
import Trail from './Trail';
import Leaderboard, { formatTime } from './Leaderboard';
import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { beaconPuzzle, trailPuzzle, dateLabel, signalAt } from './dailyPuzzles';
import { dispatchPuzzle, marketPuzzle, stallTotals } from './puzzleContent';

const initial = { moves: 0, hints: 0 };
export function readRun(id, day,user) {
  try { return JSON.parse(localStorage.getItem(runKey(id, day,user))); } catch { return null; }
}

function Beacons({ puzzle, run, update, cooldown }) {
  const { columns = [puzzle.solution[0], null, null, null], ruledOut = [], moves, hints, result } = run;
  const [mode, setMode] = useState('beacon');
  const [feedback, setFeedback] = useState('');
  const [highlight, setHighlight] = useState(null);
  const placed = columns.filter(column => column != null).length;
  const conflicting = new Set(columns.filter((column, row) => column != null && columns.indexOf(column) !== row));
  function mark(cell) {
    if (mode === 'note') {
      if (columns[Math.floor(cell / 4)] === cell % 4 || puzzle.clues[cell] != null) return;
      update({ ruledOut: ruledOut.includes(cell) ? ruledOut.filter(i => i !== cell) : [...ruledOut, cell] });
    } else {
      const row = Math.floor(cell / 4);
      const column = cell % 4;
      if (puzzle.clues[cell] != null) return;
      update({
        columns: columns.map((value, i) => i === row ? value === column ? null : column : value),
        ruledOut: ruledOut.filter(i => i !== cell),
      });
    }
    setFeedback('');
    setHighlight(null);
  }
  function firstMismatch() {
    return Object.entries(puzzle.clues).find(([cell, distance]) => signalAt(Number(cell), columns) !== distance);
  }
  function check() {
    if (conflicting.size) { setFeedback('Two beacons share a column. Each column needs exactly one.'); return; }
    if (firstMismatch()) {
      update({ moves: moves + 1 });
      const [square, expected] = firstMismatch();
      setHighlight(Number(square));
      setFeedback(`The highlighted reading needs a beacon ${expected} steps away. Your nearest is ${signalAt(Number(square), columns)}.`);
      return;
    }
    update({ result: { title: 'All beacons found', detail: `${moves} missed checks · ${hints} hints`, share: moves || hints ? `${moves} missed checks, ${hints} hints` : 'Clean solve' } });
  }
  function help() {
    const tooClose = Object.entries(puzzle.clues).find(([cell, distance]) => signalAt(Number(cell), columns) < distance);
    const clue = tooClose ?? (placed === 4 ? firstMismatch() : null);
    if (clue) {
      const cell = Number(clue[0]);
      setHighlight(cell);
      setFeedback(`Check the ${clue[1]} at row ${Math.floor(cell / 4) + 1}, column ${cell % 4 + 1}.`);
    } else {
      const row = puzzle.solution.findIndex((column, i) => column !== columns[i]);
      const column = puzzle.solution[row];
      if (row < 0) { setFeedback('Your arrangement fits. Check the grid to finish.'); return; }
      setHighlight(row * 4 + column);
      setFeedback(`A beacon belongs in row ${row + 1}, column ${column + 1}.`);
    }
    update({ hints: hints + 1 });
  }
  return <>
    {!result && <div className="arcade-tools" aria-label="Grid tools">
      <button aria-pressed={mode === 'beacon'} onClick={() => setMode('beacon')}>Place beacon</button>
      <button aria-pressed={mode === 'note'} onClick={() => setMode('note')}>Mark ruled out</button>
    </div>}
    <p className="board-guide">One beacon is already placed. A 1 must touch a beacon above, below, left, or right.</p>
    <div className="beacon-board">{Array.from({ length: 16 }, (_, cell) => {
      const column = cell % 4;
      const row = Math.floor(cell / 4);
      const clue = puzzle.clues[cell];
      const beacon = columns[row] === column;
      const note = ruledOut.includes(cell);
      return <button key={cell} className={`beacon-cell ${clue != null ? 'is-clue' : ''} ${beacon ? 'is-beacon' : ''} ${note ? 'is-note' : ''} ${cell === highlight ? 'suggested' : ''}`}
        disabled={Boolean(result) || clue != null || row === 0}
        aria-label={`Row ${row + 1}, column ${column + 1}${clue != null ? `, distance ${clue}` : beacon ? ', beacon' : note ? ', ruled out' : ', blank'}`}
        aria-pressed={clue == null ? mode === 'beacon' ? beacon : note : undefined} onClick={() => mark(cell)}>{clue ?? (beacon ? '✦' : note ? '×' : '')}</button>;
    })}</div>
    {!result && <><p className="arcade-feedback" role="status">{feedback || `${placed} of 4 beacons placed`}</p>
      <button className="game-primary" disabled={placed !== 4} onClick={check}>Check grid</button>
      <div className="arcade-tools"><button disabled={cooldown > 0} onClick={help}>{cooldown ? "Hint in "+cooldown+"s" : "Get a hint (+30s)"}</button></div></>}
  </>;
}

function Dispatch({ puzzle, run, update, cooldown }) {
  const { drafts = {}, locked = {}, final = '', moves, hints, result } = run;
  const [feedback, setFeedback] = useState('');
  const inputs = useRef([]);
  const finalInput = useRef(null);
  const letters = puzzle.clues.map(([answer, index], i) => locked[i] ? answer[index] : '·');
  function check(i) {
    const [answer] = puzzle.clues[i];
    if (drafts[i]?.trim().toUpperCase() !== answer) {
      setFeedback(`Clue ${i + 1} needs another look.`);
      update({ moves: moves + 1 });
      return;
    }
    setFeedback(`Clue ${i + 1} solved. A letter has joined the dispatch.`);
    update({ locked: { ...locked, [i]: true } });
    const next = puzzle.clues.findIndex((_, j) => j > i && !locked[j]);
    const remaining = next >= 0 ? next : puzzle.clues.findIndex((_, j) => j !== i && !locked[j]);
    (inputs.current[remaining] ?? finalInput.current)?.focus();
  }
  function submit(event) {
    event.preventDefault();
    if (final.trim().toUpperCase() !== puzzle.answer) {
      update({ moves: moves + 1 });
      setFeedback('That message doesn’t fit. Check the theme and extracted letters.');
      return;
    }
    const solved = Object.keys(locked).length;
    update({ result: { title: 'Dispatch decoded', detail: `${puzzle.answer} · ${solved}/${letters.length} clues solved · ${hints} reveals`, share: `${solved}/${letters.length} clues, ${hints} reveals` } });
    setFeedback('');
  }
  return <>
    <div className="dispatch-clues">{puzzle.clues.map(([answer, slot, clue], i) => <form key={clue} onSubmit={event => { event.preventDefault(); check(i); }}>
      <label htmlFor={`dispatch-${i}`}><strong>{i + 1}.</strong> {clue} <span>({answer.length})</span></label>
      <div className="dispatch-input"><input ref={node => { inputs.current[i] = node; }} id={`dispatch-${i}`} maxLength={answer.length} autoComplete="off" spellCheck={false} value={result || locked[i] ? answer : drafts[i] ?? ''} disabled={Boolean(result || locked[i])} onChange={event => update({ drafts: { ...drafts, [i]: event.target.value } })} />
        {result || locked[i] ? <span className="dispatch-extracted" aria-label={`Extracted letter ${answer[slot]}`}>{answer[slot]}</span> : <button disabled={(drafts[i] ?? '').trim().length !== answer.length} aria-label={`Check clue ${i + 1}`}><Check size={17} /></button>}
      </div>
    </form>)}</div>
    <div className="dispatch-meta"><p className="arcade-label">Final message</p><p>{puzzle.theme}</p>
      <div className="dispatch-letters" aria-label={`Extracted letters: ${(result ? [...puzzle.answer] : letters).join(' ')}`}>{(result ? [...puzzle.answer] : letters).map((letter, i) => <span key={i}>{letter}</span>)}</div>
      {!result && <form onSubmit={submit} className="dispatch-final"><label className="arcade-sr" htmlFor="dispatch-final">Final word</label><input ref={finalInput} id="dispatch-final" placeholder="Final word" value={final} maxLength={letters.length} autoComplete="off" spellCheck={false} onChange={event => update({ final: event.target.value })} /><button disabled={final.trim().length !== letters.length}>Decode</button></form>}
    </div>
    {!result && <div className="arcade-tools"><button onClick={() => {
      const next = puzzle.clues.findIndex((_, i) => !locked[i]);
      if (next === -1) return;
      update({ locked: { ...locked, [next]: true }, hints: hints + 1 });
      setFeedback(`Clue ${next + 1} revealed.`);
    }} disabled={cooldown > 0 || Object.keys(locked).length === letters.length}>{cooldown ? "Reveal in "+cooldown+"s" : "Reveal a clue (+30s)"}</button></div>}
    <p className="arcade-feedback" role="status">{feedback}</p>
  </>;
}

function Market({ puzzle, run, update, cooldown }) {
  const { picks = [], rounds = [], attempts = 0, result } = run;
  const round = puzzle[Math.min(rounds.length, puzzle.length - 1)];
  const { items, tags, title, target } = round;
  const [feedback, setFeedback] = useState('');
  const totals = stallTotals(picks.map(i => items[i]));
  function finishRound(correct) {
    const next = [...rounds, { correct, attempts: attempts + 1, selected: picks }];
    const score = next.reduce((sum, entry) => sum + (entry.correct ? Math.max(1, 4 - entry.attempts) : 0), 0);
    update({ rounds: next, attempts: 0, picks: [], result: next.length === puzzle.length ? {
      title: 'Market closed', detail: `${score}/${puzzle.length * 3} stars · ${next.filter(entry => entry.correct).length}/${puzzle.length} orders filled`,
      share: next.map(entry => entry.correct ? '★'.repeat(Math.max(1, 4 - entry.attempts)) : '—').join(' / '),
    } : null });
    setFeedback(correct ? 'Order filled. Here’s the next brief.' : 'Order missed. You can review it below.');
  }
  function submit() {
    if (totals.every((value, i) => value === target[i])) { finishRound(true); return; }

    update({ attempts: attempts + 1 });
    const mismatches = ['credits', ...tags].flatMap((label, i) => {
      if (totals[i] === target[i]) return [];
      return [`too ${totals[i] < target[i] ? 'few' : 'many'} ${label.toLowerCase()}`];
    });
    setFeedback(`Order returned: ${mismatches.join(', ')}. Try swapping one item.`);
  }
  return <>
    {!result && <>
      <p className="arcade-label">{title} · Order {rounds.length + 1} of {puzzle.length}</p>
      <p className="board-guide">Pick three items. Match the budget and the two tag totals.</p><div className="market-brief">{['Credits', ...tags].map((label, i) => <div key={label}><strong>{`${totals[i]} / ${target[i]}`}</strong><span>{label}</span></div>)}</div>
      <div className="market-stock">{items.map(([name, price, traits], i) => <button key={name} aria-pressed={picks.includes(i)} disabled={picks.length === 3 && !picks.includes(i)} onClick={() => {
        update({ picks: picks.includes(i) ? picks.filter(pick => pick !== i) : [...picks, i] });
        setFeedback('');
      }}><strong>{name}</strong><span>{price} cr · {tags.filter((_, index) => traits[index]).join(' + ') || 'No tags'}</span></button>)}</div>
      <p className="arcade-feedback" role="status">{feedback || `${picks.length} of 3 items selected`}</p>
      <button className="game-primary" disabled={picks.length !== 3} onClick={submit}>Check basket</button>
      <div className="arcade-tools"><button disabled={cooldown > 0} onClick={() => {
        const missing = round.solution.find(item => !picks.includes(items.indexOf(item)));
        if (!missing) { setFeedback('Your basket is ready. Check it to fill this order.'); return; }
        setFeedback('This basket needs ' + missing[0] + '.');
        update({ hints: run.hints + 1 });
      }}>{cooldown ? 'Hint in '+cooldown+'s' : 'Suggest an item (+30s)'}</button></div>
    </>}
    {rounds.length > 0 && <details className="arcade-help"><summary>Review past orders</summary><ol>{rounds.map((entry, i) => <li key={i}><strong>{entry.correct ? 'Filled' : 'Missed'}</strong> · {puzzle[i].solution.map(([name]) => name).join(', ')}</li>)}</ol></details>}
  </>;
}

const workshops = {
  'trailhead': [trailPuzzle, Trail],
  'beacon-field': [beaconPuzzle, Beacons],
  'letterlift': [dispatchPuzzle, Dispatch],
  'odd-market': [marketPuzzle, Market],
};

export default function DailyGame({ game, day }) {
  const {user} = useAccount();
  const [syncError,setSyncError] = useState(false);
  const [run, setRun] = useState(() => ({ ...initial, started: Date.now(), ...readRun(game.id, day,user) }));
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    try { localStorage.setItem(runKey(game.id, day,user), JSON.stringify(run)); } catch { /* Local play remains available. */ }
    if (run.result) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [game.id, day, run,user]);
  const cooldown = Math.max(0, Math.ceil(((run.lastHint || 0) + 20000 - now) / 1000));
  const elapsed = run.seconds ?? Math.max(1, Math.ceil((now - run.started) / 1000));
  const [generator, Component] = workshops[game.id];
  const [puzzle] = useState(() => generator(day));
  const [shareText, setShareText] = useState('');
  function update(fields) {
    const next = { ...run, ...fields, savedAt: Date.now() };
    if (fields.hints > run.hints) {
      if (Date.now() < (run.lastHint || 0) + 20000) return;
      next.lastHint = Date.now();
      setNow(next.lastHint);
    }
    if (fields.result) {
      next.seconds = Math.max(1, Math.ceil((Date.now() - run.started) / 1000));
      next.autoPost = true;
    }
    setRun(next);
    if (user) db.from('game_progress').upsert({player_id:user,game_id:game.id,day,run:next}).then(({error})=>setSyncError(Boolean(error)));
    try { localStorage.setItem(runKey(game.id, day,user), JSON.stringify(next)); } catch { /* Play continues in memory. */ }
  }
  async function share() {
    const text = `${game.title} · ${dateLabel(day)}\n${run.result.share}\n${window.location.origin}/games`;
    try { await navigator.clipboard.writeText(text); setShareText('Result copied.'); } catch { setShareText(text); }
  }
  return <section className="daily-panel" aria-labelledby="daily-title" data-game={game.id}>
    <p className="daily-category">{game.category}</p>
    <h2 id="daily-title" className="module-title">{game.title}</h2>
    <p className="game-description">{game.rules}</p>
    <details className="arcade-help"><summary>How to play</summary><p>{game.help}</p></details>
    <div className="score-strip"><span>{run.result ? "Final time" : "Time"} <b>{formatTime(elapsed + run.hints * 30)}</b></span><span>{run.hints ? "Includes "+run.hints*30+"s hint penalty" : "Hints +30s · cooldown 20s"}</span></div>
    <Component puzzle={puzzle} run={run} update={update} cooldown={cooldown} />
    {run.result && <div className="daily-result"><strong role="status">{run.result.title}</strong><p>{run.result.detail}</p><button className="game-text-button" onClick={share}>Copy result</button>{shareText && <p className="share-status" role="status">{shareText}</p>}</div>}
    {syncError && <p role="status">Progress saved on this device. Cloud sync will retry on your next move or sign-in.</p>}
    <Leaderboard game={game} day={day} run={run} />
  </section>;
}
