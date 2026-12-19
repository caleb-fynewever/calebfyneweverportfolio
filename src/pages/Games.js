import { AccountProvider, AccountControls, useAccount } from '../components/games/GameAccount';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import GameCover from '../components/games/GameCover';
import DailyGame, { readRun } from '../components/games/DailyGame';
import { dateLabel, dayNumber } from '../components/games/dailyPuzzles';
import { GAMES, GAME_BY_ID } from '../components/games/gameCatalog';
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
  const [archivedDay, setArchivedDay] = useState(returned?.day === dayNumber() ? null : returned?.day ?? null);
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
    document.title = 'games - caleb fynewever';
    window.scrollTo(0, 0);
    return () => { document.title = previous; };
  }, []);

  useEffect(() => {
    const refresh = () => setToday(dayNumber());
    const timer = window.setInterval(refresh, 1000 * 30);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  function toggleHoliday() {
    const next = !holiday;
    setHoliday(next);
    try { localStorage.setItem('cf-games-holiday', next ? 'on' : 'off'); } catch { /* Optional storage */ }
  }

  function selectGame(id) {
    if (!id) setToday(dayNumber());
    setActiveGame(id);
  }

  return (
    <div className={`games-page ${holiday ? 'holiday-on' : ''}`}>
      {holiday && <HolidayScene layout={activeGame} />}
      <header className="games-header">
        <Link className="games-home" to="/">caleb fynewever<span> / games</span></Link>
        <div className="header-switches">
          <button className="holiday-toggle" aria-pressed={holiday} onClick={toggleHoliday}>
            <span aria-hidden="true">✳</span> holiday mode <span className="toggle-track" aria-hidden="true"><span /></span>
          </button>
        </div>
        <AccountControls game={activeGame} day={day} />
      </header>

      <main className={game ? 'games-main in-play' : 'games-main'}>
        <div className="games-intro">
          <h1>daily games</h1>
        </div>

        {game ? (
          <div className="active-game">
            <button ref={backButton} className="game-back" onClick={() => selectGame(null)}>all games</button>
            {ready && (!user || name) ? (
              <DailyGame key={`${user || 'guest'}-${game.id}-${day}`} game={game} day={day} />
            ) : (
              <p>{ready ? 'Choose a username above to save your progress.' : 'Loading saved progress…'}</p>
            )}
          </div>
        ) : (
          <>
            <div className="arcade-date">
              <label htmlFor="arcade-date">puzzle date:</label>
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
                    {offset === 0 ? 'today' : dateLabel(today - offset)}
                  </option>
                ))}
              </select>
            </div>

            <div className="games-catalog">
              {GAMES.map(({ id, title, category, description, supportsEndless, maxAttempts }) => {
                const run = readRun(id, day, user, 'daily');
                const action = run?.draft?.done ? 'view result' : run?.draft ? 'resume' : 'play';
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
                        <span className="preview-best">best: {run.best.displayMetric}</span>
                      ) : maxAttempts ? (
                        <span className="preview-mode-tag">{maxAttempts} daily runs</span>
                      ) : supportsEndless ? (
                        <span className="preview-mode-tag">daily + endless</span>
                      ) : (
                        <span className="preview-mode-tag">daily puzzle</span>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          </>
        )}

        <p className="games-disclosure">this is page was vibed thx codex</p>
      </main>

      <footer className="games-footer">
        <Link to="/">back to the portfolio</Link>
        <div>
          <Link to="/privacy-policy">privacy policy</Link>
          {' · '}
          <Link to="/terms-of-service">terms of service</Link>
        </div>
      </footer>
    </div>
  );
}
