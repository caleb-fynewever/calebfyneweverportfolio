import { useState } from 'react';
const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
export function winner(board) {
  for (const [a,b,c] of lines) if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  return board.every(Boolean) ? 'draw' : null;
}
export function computerMove(board) {
  const available = board.map((value, i) => value ? null : i).filter(i => i !== null);
  return available[Math.floor(Math.random() * available.length)];
}
export default function SnowThree() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const result = winner(board);
  function play(index) {
    if (board[index] || result) return;
    const next = [...board]; next[index] = 'X';
    if (!winner(next)) next[computerMove(next)] = 'O';
    setBoard(next);
  }
  return <section className="gift-game" aria-labelledby="three-title"><span className="game-category">CLASSIC GAME</span><h2 id="three-title" className="module-title">Snow Three</h2><p className="game-description">Tic-tac-toe with a winter coat. You’re the snowflake (✳); the computer plays ornaments (○). Get three in a row. The computer picks a random empty square.</p><div className="logic-board">{board.map((value, index) => <button key={index} className={`three-cell ${value === 'O' ? 'ornament' : ''}`} aria-label={`Square ${index + 1}: ${value === 'X' ? 'snowflake' : value === 'O' ? 'ornament' : 'empty'}`} disabled={Boolean(value || result)} onClick={() => play(index)}>{value === 'X' ? '✳' : value === 'O' ? '○' : ''}</button>)}</div><p role="status" className="game-message">{result === 'X' ? 'Three in a row. You win!' : result === 'O' ? 'The ornaments win this round. Try again!' : result === 'draw' ? 'A snowy stalemate. It’s a draw!' : 'Your turn. Pick an empty square.'}</p><button className="game-primary" onClick={() => setBoard(Array(9).fill(null))}>New round</button></section>;
}
