import { useState } from 'react';
export function toggleLights(board, index) {
  const row = Math.floor(index / 3), col = index % 3;
  return board.map((lit, i) => Math.abs(Math.floor(i / 3) - row) + Math.abs(i % 3 - col) <= 1 ? !lit : lit);
}
export function solveLights(board) {
  let best = null;
  for (let mask = 0; mask < 512; mask++) {
    const presses = Array.from({ length: 9 }, (_, i) => i).filter(i => mask & (1 << i));
    if (best && presses.length >= best.length) continue;
    const result = presses.reduce((state, index) => toggleLights(state, index), board);
    if (result.every(lit => !lit)) best = presses;
  }
  return best;
}
export function newLights() {
  // Three distinct legal presses give every new puzzle a solution of at most three moves.
  const positions = Array.from({ length: 9 }, (_, i) => i);
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }
  return positions.slice(0, 3).reduce((board, index) => toggleLights(board, index), Array(9).fill(false));
}
export default function LightsOut() {
  const [board, setBoard] = useState(newLights);
  const [moves, setMoves] = useState(0);
  const [hint, setHint] = useState(null);
  const won = board.every(lit => !lit);
  return <section className="gift-game" aria-labelledby="lights-title"><span className="game-category">LOGIC GAME</span><h2 id="lights-title" className="module-title">Lights Out</h2><p className="game-description">Turn off every holiday light. Each tap flips that light and its neighbors above, below, left, and right. You can tap dark lights, too. Each new puzzle starts within three moves of a solution.</p><div className="logic-board">{board.map((lit, index) => <button key={index} className={`light-cell ${lit ? 'is-lit' : ''} ${hint === index ? 'light-hint' : ''}`} aria-label={`Light ${index + 1}: ${lit ? 'on' : 'off'}`} aria-pressed={lit} disabled={won} onClick={() => { setBoard(toggleLights(board, index)); setMoves(moves + 1); setHint(null); }}><span aria-hidden="true">✦</span></button>)}</div><p role="status" className="game-message">{won ? `Lights out! Solved in ${moves} ${moves === 1 ? 'move' : 'moves'}.` : hint !== null ? `Try light ${hint + 1} (row ${Math.floor(hint / 3) + 1}, column ${hint % 3 + 1}).` : `${moves} moves · ${board.filter(Boolean).length} lights left`}</p><button className="game-primary" onClick={() => { setBoard(newLights()); setMoves(0); setHint(null); }}>New puzzle</button>{!won && <button className="game-text-button" onClick={() => setHint(solveLights(board)?.[0] ?? null)}>Show next move</button>}</section>;
}
