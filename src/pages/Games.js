import { AccountProvider, AccountControls, useAccount } from '../components/games/GameAccount';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import GameCover from '../components/games/GameCover';
import DailyGame, { readRun } from '../components/games/DailyGame';
import { dateLabel, dayNumber } from '../components/games/dailyPuzzles';
import HolidayScene from '../components/games/HolidayScene';
import './Games.css';

const games = [
  { id: 'trailhead', title: 'Trailhead', category: 'Maze', description: 'Guide a hiker through three trail markers.', rules: 'Move the dot through markers 1, 2 and 3. Tap an adjacent open square or use the arrow keys.', help: 'Dark lines are walls. Tinted neighboring squares are open paths. At a dead end, take a step back. A hint highlights the next step toward the finish.' },
  { id: 'beacon-field', title: 'Beacon Field', category: 'Deduction', description: 'Find three missing beacons on a four-by-four map.', rules: 'Place one beacon per row and per column. Each number is the distance to the nearest beacon.', help: 'Count squares horizontally and vertically, never diagonally. A reading of 2 needs a beacon exactly two steps away and none closer. Use Mark ruled out to pencil in squares that cannot hold a beacon.' },
  { id: 'letterlift', title: 'Letterlift', category: 'Wordplay', description: 'Solve the clues and piece their extracted letters into one final message.', rules: 'Answer short clues to collect the letters of a mystery word. Guess it whenever you’re ready.', help: 'Clues can be solved in any order. The number in parentheses is the answer length. You can submit the final word early, or solve every clue first. Reveals are counted in your result.' },
  { id: 'odd-market', title: 'Odd Market', category: 'Strategy', description: 'Build three baskets from a small shopping list.', rules: 'Pick exactly three items that match the budget and both tag counts.', help: 'A card with two tags counts toward both. A card with no tags still costs credits and takes one of your three slots. Each order has one solution. Swap items and try again as often as you like. An order earns three, two, or one star depending on which try succeeds.' },
];

export default function Games() { return <AccountProvider><GamesPage /></AccountProvider>; }
function GamesPage() {
  const {user,name,ready} = useAccount();
  const [holiday, setHoliday] = useState(() => {
    try { return localStorage.getItem('cf-games-holiday') !== 'off'; } catch { return true; }
  });
  const [returned] = useState(() => {
    try {
      const entry = JSON.parse(sessionStorage.getItem('cf-login-return'));
      return games.some(game => game.id === entry?.id) && Number.isInteger(entry.day) && entry.day <= dayNumber() && entry.day >= dayNumber() - 13 ? entry : null;
    } catch { return null; }
  });
  useEffect(() => { try { sessionStorage.removeItem('cf-login-return'); } catch { /* Optional storage. */ } }, []);
  const [activeGame, setActiveGame] = useState(returned?.id ?? null);
  const [today, setToday] = useState(dayNumber);
  const [archivedDay, setArchivedDay] = useState(returned?.day ?? null);
  const day = Math.max(archivedDay ?? today, today - 13);
  const backButton = useRef(null);
  const playButtons = useRef({});
  const previousGame = useRef(null);
  const game = games.find(item => item.id === activeGame);
  useEffect(() => {
    if (activeGame) backButton.current?.focus();
    else if (previousGame.current) playButtons.current[previousGame.current]?.focus();
    previousGame.current = activeGame;
  }, [activeGame]);
  useEffect(() => {
    const previous = document.title;
    document.title = 'For Fun · Caleb Fynewever';
    window.scrollTo(0, 0);
    return () => { document.title = previous; };
  }, []);
  useEffect(() => {
    if (activeGame) return;
    const refresh = () => setToday(dayNumber());
    const timer = window.setInterval(refresh, 1000 * 30);
    window.addEventListener('focus', refresh);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [activeGame]);
  function toggleHoliday() {
    const next = !holiday;
    setHoliday(next);
    try { localStorage.setItem('cf-games-holiday', next ? 'on' : 'off'); } catch { /* The toggle still works for this visit. */ }
  }
  function selectGame(id) {
    if (!id) setToday(dayNumber());
    setActiveGame(id);
  }
  return <div className={`games-page ${holiday ? 'holiday-on' : ''}`}>
    {holiday && <HolidayScene layout={activeGame} />}
    <header className="games-header">
      <Link className="games-home" to="/">caleb fynewever<span> / for fun</span></Link>
      <button className="holiday-toggle" aria-pressed={holiday} onClick={toggleHoliday}><span aria-hidden="true">✳</span> Holiday mode <span className="toggle-track" aria-hidden="true"><span /></span></button>
      <AccountControls game={activeGame} day={day} />
    </header>
    <main className={game ? "games-main in-play" : "games-main"}>
      <div className="games-intro"><h1>For Fun</h1><p className="games-kicker">{day === today ? 'Daily puzzles' : 'Archive'} · {dateLabel(day)} UTC</p></div>
      {game ? <div className="active-game">
        <button ref={backButton} className="game-back" onClick={() => selectGame(null)}>All games</button>
        {ready && (!user || name) ? <DailyGame key={`${user || "guest"}-${game.id}-${day}`} game={game} day={day} /> : <p>{ready ? "Choose a username above to save your progress." : "Loading saved progress…"}</p>}
      </div> : <>
        <div className="arcade-date"><label htmlFor="arcade-date">Puzzle date</label><select id="arcade-date" value={day} onChange={event => { const selected = Number(event.target.value); setArchivedDay(selected === today ? null : selected); }}>
          {Array.from({ length: 14 }, (_, offset) => <option key={today - offset} value={today - offset}>{offset === 0 ? 'Today' : dateLabel(today - offset)}</option>)}
        </select></div>
        <div className="games-catalog">
          {games.map(({ id, title, category, description }) => {
            const run = readRun(id, day,user);
            const action = run?.result ? 'View result' : run ? 'Resume' : 'Play';
            return <section className="game-preview" key={id} data-game={id}>
              <GameCover id={id} />
              <span className="game-category">{category}</span>
              <h2>{title}</h2><p>{description}</p>
              <button ref={node => { playButtons.current[id] = node; }} className="game-primary" aria-label={`${action} · ${title}`} onClick={() => selectGame(id)}>{action}</button>
            </section>;
          })}
        </div></>}
      <p className="games-disclosure">This games page is vibe-coded with AI</p>
    </main>
    <footer className="games-footer"><Link to="/">Back to the portfolio</Link></footer>
  </div>;
}
