import { useState } from 'react';
const puzzles = [
  { word: 'WINTER', scrambled: 'TWIREN', hint: 'The coldest season' },
  { word: 'MITTEN', scrambled: 'TIMENT', hint: 'A warm hand covering' },
  { word: 'CANDLE', scrambled: 'DANCEL', hint: 'A little light with a wick' },
  { word: 'SLEIGH', scrambled: 'GILESH', hint: 'A ride through the snow' },
  { word: 'FROST', scrambled: 'STORF', hint: 'Ice crystals on a window' },
  { word: 'COCOA', scrambled: 'OACOC', hint: 'Something warm to sip' },
];
export default function WordFlurry() {
  const [round, setRound] = useState(0);
  const [answer, setAnswer] = useState('');
  const [solved, setSolved] = useState(false);
  const [hint, setHint] = useState(false);
  const [message, setMessage] = useState('Unscramble the letters into a winter word.');
  const puzzle = puzzles[round];
  function check(event) {
    event.preventDefault();
    if (answer.trim().toUpperCase() === puzzle.word) { setSolved(true); setMessage('That’s it! A little order in the flurry.'); }
    else setMessage('Not quite. Try rearranging those letters again.');
  }
  function next() { setRound((round + 1) % puzzles.length); setAnswer(''); setSolved(false); setHint(false); setMessage('Unscramble the letters into a winter word.'); }
  return <section className="gift-game" aria-labelledby="flurry-title"><span className="game-category">WORD GAME · {round + 1} OF {puzzles.length}</span><h2 id="flurry-title" className="module-title">Word Flurry</h2><p className="game-description">Six winter words, a few mixed-up letters.</p><div className="letter-flurry" aria-label={`Letters: ${puzzle.scrambled.split('').join(', ')}`}>{[...puzzle.scrambled].map((letter, i) => <span key={i}>{letter}</span>)}</div><form onSubmit={check}><label className="answer-label" htmlFor="flurry-answer">Your word</label><input id="flurry-answer" className="word-answer" value={answer} onChange={event => setAnswer(event.target.value)} autoComplete="off" spellCheck="false" maxLength={12} disabled={solved} /><p role="status" className="game-message">{message}</p>{!solved && <button className="game-primary" disabled={!answer.trim()}>Check word</button>}</form>{solved && <button className="game-primary" onClick={next}>{round === puzzles.length - 1 ? 'Play from the beginning' : 'Next word'}</button>}<button className="game-text-button" onClick={() => setHint(true)} disabled={hint}>Show hint</button>{hint && <p className="game-description">{puzzle.hint}</p>}</section>;
}
