import { AccountProvider, AccountControls, useAccount } from '../components/games/GameAccount';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PixelTitle from '../components/games/PixelTitle';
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
      return GAME_BY_ID[entry?.id] && !GAME_BY_ID[entry.id].url && Number.isInteger(entry.day) && entry.day <= dayNumber() && entry.day >= dayNumber() - 13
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
  const catalog = game ? [] : GAMES.map(entry => ({ ...entry, run: entry.url ? null : readRun(entry.id, day, user) }));
  const localGames = catalog.filter(entry => !entry.url);
  const completed = localGames.filter(entry => entry.run?.draft?.done).length;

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
    // Let a run that crosses midnight finish on its original board.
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
        {game ? (
          <div className="active-game">
            <h1 className="arcade-sr">daily games</h1>
            <button ref={backButton} className="game-back" onClick={() => selectGame(null)}><span aria-hidden="true">← </span> all games</button>
            {ready && (!user || name) ? (
              <DailyGame key={`${user || 'guest'}-${game.id}-${day}`} game={game} day={day} onBack={() => selectGame(null)} />
            ) : (
              <p>{ready ? 'Choose a username above to save your progress.' : 'Loading saved progress…'}</p>
            )}
          </div>
        ) : (
          <>
            <div className="games-intro">
              <h1><PixelTitle>daily games</PixelTitle></h1>
              <div className="arcade-date">
                <div className="daily-count">
                  <span aria-hidden="true">{localGames.map(entry => <i key={entry.id} className={entry.run?.best ? 'filled' : ''} />)}</span>
                  {completed}/{localGames.length} complete
                </div>
                <label htmlFor="arcade-date" className="arcade-sr">puzzle date</label>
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
                      {offset === 0 ? 'Today · ' + dateLabel(today) : dateLabel(today - offset)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="games-catalog">
              {catalog.map(({ id, title, category, description, maxAttempts, sortDir, run, url }) => {
                const action = run?.draft?.done ? 'view result' : run?.draft ? 'resume' : 'play';
                const Play = url ? 'a' : 'button';
                return (
                  <section className="game-preview" key={id} data-game={id}>
                    <GameCover id={id} />
                    <div className="preview-copy">
                      <h2><PixelTitle>{title}</PixelTitle></h2>
                      <span className="game-category">{category}</span>
                      <p>{description}</p>
                      <div className="preview-foot">
                        <Play
                          ref={node => { playButtons.current[id] = node; }}
                          className="game-primary"
                          aria-label={`${action} · ${title}`}
                          {...(url ? { href: url } : { onClick: () => selectGame(id) })}
                        >
                          {action} <span aria-hidden="true">▶</span>
                        </Play>
                        {url ? (
                          <span className="preview-mode-tag">{new URL(url).hostname}</span>
                        ) : run?.best ? (
                          <span className="preview-best">best: {run.best.displayMetric}</span>
                        ) : maxAttempts ? (
                          <span className="preview-mode-tag">{maxAttempts} daily runs</span>
                        ) : (
                          <span className="preview-mode-tag">{sortDir === 'asc' ? 'time trial' : 'high score'}</span>
                        )}
                      </div>
                    </div>
                  </section>
                );
              })}
            </div>
          </>
        )}

        <p className="games-disclosure">games refresh at midnight UTC · vibed with codex</p>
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
