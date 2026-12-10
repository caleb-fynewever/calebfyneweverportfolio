import { AccountProvider, AccountControls, useAccount } from '../components/games/GameAccount';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import GameCover from '../components/games/GameCover';
import DailyGame, { readRun } from '../components/games/DailyGame';
import { dateLabel, dayNumber } from '../components/games/dailyPuzzles';
import { GAMES, GAME_BY_ID } from '../components/games/gameCatalog';
import { isMuted, setMuted } from '../components/games/soundFX';
import HolidayScene from '../components/games/HolidayScene';
import './Games.css';

export default function Games() {
  return (
    <AccountProvider>
      <GamesPage />
    </AccountProvider>
  );
}

function GamesPage() {
  const { user, name, ready } = useAccount();
  const [holiday, setHoliday] = useState(() => {
    try { return localStorage.getItem('cf-games-holiday') !== 'off'; } catch { return true; }
  });
  const [soundOff, setSoundOff] = useState(isMuted);

  const [returned] = useState(() => {
    try {
      const entry = JSON.parse(sessionStorage.getItem('cf-login-return'));
      return GAME_BY_ID[entry?.id] && Number.isInteger(entry.day) && entry.day <= dayNumber() && entry.day >= dayNumber() - 13
        ? entry
        : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try { sessionStorage.removeItem('cf-login-return'); } catch { /* Optional storage */ }
  }, []);

  const [activeGame, setActiveGame] = useState(returned?.id ?? null);
  const [today, setToday] = useState(dayNumber);
  const [archivedDay, setArchivedDay] = useState(returned?.day ?? null);
  const day = Math.max(archivedDay ?? today, today - 13);

  const backButton = useRef(null);
  const playButtons = useRef({});
  const previousGame = useRef(null);
  const game = GAME_BY_ID[activeGame];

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
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [activeGame]);

  function toggleHoliday() {
    const next = !holiday;
    setHoliday(next);
    try { localStorage.setItem('cf-games-holiday', next ? 'on' : 'off'); } catch { /* Optional storage */ }
  }

  function toggleSound() {
    setSoundOff(setMuted(!soundOff));
  }

  function selectGame(id) {
    if (!id) setToday(dayNumber());
    setActiveGame(id);
  }

  return (
    <div className={`games-page ${holiday ? 'holiday-on' : ''}`}>
      {holiday && <HolidayScene layout={activeGame} />}
      <header className="games-header">
        <Link className="games-home" to="/">caleb fynewever<span> / for fun</span></Link>
        <div className="header-switches">
          <button className="holiday-toggle" aria-pressed={holiday} onClick={toggleHoliday}>
            <span aria-hidden="true">✳</span> Holiday mode <span className="toggle-track" aria-hidden="true"><span /></span>
          </button>
          <button className="sound-toggle" aria-pressed={!soundOff} onClick={toggleSound}>
            {soundOff ? 'Sound off' : 'Sound on'}
          </button>
        </div>
        <AccountControls game={activeGame} day={day} />
      </header>

      <main className={game ? 'games-main in-play' : 'games-main'}>
        <div className="games-intro">
          <h1>For Fun</h1>
          <p className="games-kicker">
            {day === today ? 'Daily seeded arcade' : 'Archive'} · {dateLabel(day)} UTC
          </p>
        </div>

        {game ? (
          <div className="active-game">
            <button ref={backButton} className="game-back" onClick={() => selectGame(null)}>All games</button>
            {ready && (!user || name) ? (
              <DailyGame key={`${user || 'guest'}-${game.id}-${day}`} game={game} day={day} />
            ) : (
              <p>{ready ? 'Choose a username above to save your progress.' : 'Loading saved progress…'}</p>
            )}
          </div>
        ) : (
          <>
            <div className="arcade-date">
              <label htmlFor="arcade-date">Puzzle date</label>
              <select
                id="arcade-date"
                value={day}
                onChange={event => {
                  const selected = Number(event.target.value);
                  setArchivedDay(selected === today ? null : selected);
                }}
              >
                {Array.from({ length: 14 }, (_, offset) => (
                  <option key={today - offset} value={today - offset}>
                    {offset === 0 ? 'Today' : dateLabel(today - offset)}
                  </option>
                ))}
              </select>
            </div>

            <div className="games-catalog">
              {GAMES.map(({ id, title, category, description, supportsEndless }) => {
                const run = readRun(id, day, user, 'daily');
                const action = run?.draft?.done ? 'View result' : run?.draft ? 'Resume' : 'Play';
                return (
                  <section className="game-preview" key={id} data-game={id}>
                    <GameCover id={id} />
                    <span className="game-category">{category}</span>
                    <h2>{title}</h2>
                    <p>{description}</p>
                    <div className="preview-foot">
                      <button
                        ref={node => { playButtons.current[id] = node; }}
                        className="game-primary"
                        aria-label={`${action} · ${title}`}
                        onClick={() => selectGame(id)}
                      >
                        {action}
                      </button>
                      {run?.best ? (
                        <span className="preview-best">Best: {run.best.displayMetric}</span>
                      ) : supportsEndless ? (
                        <span className="preview-mode-tag">Daily + Endless</span>
                      ) : (
                        <span className="preview-mode-tag">Daily puzzle</span>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          </>
        )}

        <p className="games-disclosure">This is the only vibe-coded page on my portfolio.</p>
      </main>

      <footer className="games-footer">
        <Link to="/">Back to the portfolio</Link>
      </footer>
    </div>
  );
}
