import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import GiftMatch from '../components/games/GiftMatch';
import PixelIcon from '../components/games/PixelIcon';
import WordFlurry from '../components/games/WordFlurry';
import LightsOut from '../components/games/LightsOut';
import SnowThree from '../components/games/SnowThree';
import './Games.css';

// Add future games here; each module owns its rules and state.
const games = [
  { id: 'gift-match', title: 'Gift Match', category: 'Memory', icon: 'gift', description: 'Unwrap the gifts. Find all six matching pairs in as few moves as possible.', Component: GiftMatch },
  { id: 'word-flurry', title: 'Word Flurry', category: 'Words', icon: 'mitten', description: 'Untangle a flurry of letters to uncover six winter words.', Component: WordFlurry },
  { id: 'lights-out', title: 'Lights Out', category: 'Logic', icon: 'star', description: 'One tap changes everything. Can you switch off every light?', Component: LightsOut },
  { id: 'snow-three', title: 'Snow Three', category: 'Classic', icon: 'snowman', description: 'Snowflakes versus ornaments. Take on the computer in tic-tac-toe.', Component: SnowThree },
];
function HolidayScene() {
  return <div className="holiday-scene" aria-hidden="true">
    <div className="holiday-lights">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
    <div className="snowfall">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, '--delay': `${-i * 1.7}s`, '--duration': `${12 + i % 8}s` }} />)}</div>
    <div className="winter-edge winter-left"><PixelIcon kind="tree" /><PixelIcon kind="tree" /><PixelIcon kind="gift" /></div>
    <div className="winter-edge winter-right"><PixelIcon kind="snowman" /><PixelIcon kind="tree" /><PixelIcon kind="tree" /></div>
    <div className="snow-ground" />
  </div>;
}
export default function Games() {
  const [holiday, setHoliday] = useState(true);
  const [activeGame, setActiveGame] = useState(null);
  const backButton = useRef(null);
  const playButtons = useRef({});
  const previousGame = useRef(null);
  useEffect(() => {
    if (activeGame) backButton.current?.focus();
    else if (previousGame.current) playButtons.current[previousGame.current]?.focus();
    previousGame.current = activeGame;
  }, [activeGame]);
  const ActiveGame = games.find(game => game.id === activeGame)?.Component;
  useEffect(() => {
    const previous = document.title;
    document.title = 'For Fun · Caleb Fynewever';
    window.scrollTo(0, 0);
    return () => { document.title = previous; };
  }, []);
  return <div className={`games-page ${holiday ? 'holiday-on' : ''}`}>
    {holiday && <HolidayScene />}
    <header className="games-header"><Link className="games-home" to="/">caleb fynewever<span> / for fun</span></Link><button className="holiday-toggle" aria-pressed={holiday} onClick={() => setHoliday(value => !value)}><span aria-hidden="true">✳</span> Holiday mode <span className="toggle-track"><span /></span></button></header>
    <main className="games-main"><div className="games-intro"><h1>For Fun</h1><p>Pick a game. Take a break.</p><span className="winter-label"><PixelIcon kind="star" /> The holiday edition <PixelIcon kind="star" /></span></div>
      {ActiveGame ? <div className="active-game"><button ref={backButton} className="game-back" onClick={() => setActiveGame(null)}>All games</button><ActiveGame autoStart /></div> : <div className="games-catalog">{games.map(game => <section className="game-preview" key={game.id}><div className="preview-art"><PixelIcon kind={game.icon} /></div><span className="game-category">{game.category}</span><h2>{game.title}</h2><p>{game.description}</p><button ref={node => { playButtons.current[game.id] = node; }} className="game-primary" aria-label={`Play ${game.title}`} onClick={() => setActiveGame(game.id)}>Play</button></section>)}</div>}
      <p className="games-disclosure"><strong>A little transparency:</strong> This games page is vibe-coded with AI. It’s the only vibed part of my portfolio, just for fun</p>
    </main>
    <footer className="games-footer"><span>Made for the fun of it.</span><Link to="/">Back to the portfolio</Link></footer>
  </div>;
}
