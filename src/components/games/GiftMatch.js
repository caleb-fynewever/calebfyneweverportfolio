import { useEffect, useRef, useState } from 'react';
import PixelIcon from './PixelIcon';

const symbols = ['gift', 'tree', 'star', 'mitten', 'mug', 'snowman'];
const bestKey = 'cf-gift-match-best';
export function makeDeck() {
  const deck = [...symbols, ...symbols].map((kind, id) => ({ kind, id }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
function readBest() {
  try { const value = Number(localStorage.getItem(bestKey)); return Number.isInteger(value) && value >= 6 ? value : null; } catch { return null; }
}
export default function GiftMatch({ autoStart = false }) {
  const [deck, setDeck] = useState(makeDeck);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [playing, setPlaying] = useState(autoStart);
  const [best, setBest] = useState(readBest);
  const [message, setMessage] = useState(autoStart ? 'Pick two gifts. Find the six matching pairs.' : 'A little memory. A little holiday magic.');
  const firstCard = useRef(null);
  const won = matched.length === 12;

  useEffect(() => {
    if (flipped.length !== 2) return;
    const [a, b] = flipped;
    if (deck[a].kind === deck[b].kind) {
      setMatched(previous => [...previous, a, b]);
      setFlipped([]);
      setMessage('A perfect pair! Keep unwrapping.');
      return;
    }
    setMessage('Not a match. Remember those for later!');
    const timer = setTimeout(() => setFlipped([]), 900);
    return () => clearTimeout(timer);
  }, [flipped, deck]);

  useEffect(() => {
    if (!won) return;
    setMessage(`All wrapped up! You found every pair in ${moves} moves.`);
    if (best === null || moves < best) {
      setBest(moves);
      try { localStorage.setItem(bestKey, String(moves)); } catch { /* Play still works without storage. */ }
    }
  }, [won, moves, best]);

  function start() {
    setDeck(makeDeck()); setFlipped([]); setMatched([]); setMoves(0); setPlaying(true);
    setMessage('Pick two gifts. Find the six matching pairs.');
    firstCard.current?.focus();
  }
  function flip(index) {
    if (!playing || won || flipped.length === 2 || flipped.includes(index) || matched.includes(index)) return;
    setFlipped(previous => [...previous, index]);
    if (flipped.length === 1) setMoves(previous => previous + 1);
  }

  return <section className="gift-game" aria-labelledby="gift-title">
    <div className="game-heading"><span className="game-category">MEMORY GAME</span><span className="game-length">A minute or two</span></div>
    <div className="game-title"><PixelIcon /><h2 id="gift-title">Gift Match</h2></div>
    <p className="game-description">Good things come in pairs. Unwrap the gifts<br className="desktop-break" /> and see how few moves it takes to match them all.</p>
    <div className="game-stats"><div><span>Moves</span><strong>{moves.toString().padStart(2, '0')}</strong></div><div><span>Pairs</span><strong>{matched.length / 2}<small> / 6</small></strong></div><div><span>Personal best</span><strong>{best ?? '—'}{best && <small> moves</small>}</strong></div></div>
    <div className={`gift-board ${!playing ? 'gift-board-preview' : ''}`} aria-label="Gift matching board">
      {deck.map((card, index) => {
        const revealed = flipped.includes(index) || matched.includes(index);
        const isMatched = matched.includes(index);
        return <button ref={index === 0 ? firstCard : undefined} key={card.id} className={`gift-card ${revealed ? 'is-revealed' : ''} ${isMatched ? 'is-matched' : ''}`} onClick={() => flip(index)} aria-label={`Gift ${index + 1}${revealed ? `: ${card.kind}${isMatched ? ', matched' : ''}` : ', face down'}`} aria-disabled={!playing || won || isMatched || flipped.length === 2 || flipped.includes(index)} tabIndex={!playing ? -1 : 0}><PixelIcon kind={revealed ? card.kind : 'gift'} />{isMatched && <span className="match-check" aria-hidden="true">✓</span>}</button>;
      })}
    </div>
    <p className={`game-message ${won ? 'game-won' : ''}`} role="status">{message}</p>
    <button className="game-primary" onClick={start}>{!playing ? 'Let’s play' : won ? 'Play again' : 'Start over'}</button>
    <details className="game-instructions"><summary>How to play</summary><p>Choose two gifts to reveal what’s inside. Matching pairs stay open; other gifts flip back after a moment. Find all six pairs in as few moves as you can. Each pair of flips counts as one move. No timer, no rush.</p><p>Use Tab to choose a gift and Enter or Space to unwrap it. Your best score is saved in this browser when storage is available.</p></details>
  </section>;
}
