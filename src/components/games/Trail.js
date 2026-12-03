import { useState } from 'react';

export default function Trail({ puzzle, run, update, cooldown }) {
  const path = run.path ?? [0];
  const head = path[path.length - 1];
  const [hint, setHint] = useState(null);
  function move(cell) {
    if (run.result || !puzzle.links[head].includes(cell)) return;
    const previous = path.indexOf(cell);
    const next = previous < 0 ? [...path, cell] : path.slice(0, previous + 1);
    setHint(null);
    update({ path: next, result: cell === puzzle.stops[2] ? { title: 'Trail complete', detail: 'All three trail markers reached.', share: 'Trail complete' } : null });
  }
  function help() {
    const i = puzzle.route.indexOf(head);
    setHint(i < 0 ? path[path.length - 2] : puzzle.route[i + 1]);
    update({ hints: run.hints + 1 });
  }
  const directions = { ArrowUp: -5, ArrowDown: 5, ArrowLeft: -1, ArrowRight: 1 };
  return <>
    <p className="arcade-label">Markers reached · {puzzle.stops.filter(i => path.includes(i)).length} / 3</p>
    <div className="trail-grid" role="group" aria-label="Trail maze" tabIndex={0} onKeyDown={event => {
      if (directions[event.key]) { event.preventDefault(); move(head + directions[event.key]); }
    }}>{puzzle.links.map((exits, cell) => {
      const marker = puzzle.stops.indexOf(cell) + 1;
      const available = exits.includes(head);
      return <button key={cell} type="button" aria-disabled={!available || !!run.result} aria-label={'Square ' + (cell + 1) + (marker ? ', marker ' + marker : '') + (head === cell ? ', current position' : '')}
        className={['trail-cell',path.includes(cell) && 'traveled',available && 'available',hint === cell && 'suggested'].filter(Boolean).join(' ')}
        style={{ borderTopWidth: exits.includes(cell-5) ? 0 : 2, borderBottomWidth: exits.includes(cell+5) ? 0 : 2, borderLeftWidth: exits.includes(cell-1) ? 0 : 2, borderRightWidth: exits.includes(cell+1) ? 0 : 2 }}
        onClick={() => move(cell)}>{head === cell ? '●' : marker || (path.includes(cell) ? '·' : '')}</button>;
    })}</div>
    {!run.result && <div className="arcade-tools"><button disabled={path.length < 2} onClick={() => move(path[path.length - 2])}>Step back</button><button disabled={cooldown > 0} onClick={help}>{cooldown ? 'Hint in '+cooldown+'s' : 'Show next step (+30s)'}</button></div>}
  </>;
}
