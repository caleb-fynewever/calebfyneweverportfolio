import { useEffect, useState } from 'react';
import { db, useAccount, postGameScores, scoreRow, isMissingMigrationError } from './GameAccount';
import { utcDateIso, dateLabel } from './dailyPuzzles';

export function formatTime(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

export function formatCentis(centis) {
  const total = Math.max(0, Math.round(centis));
  const mins = Math.floor(total / 6000);
  const secs = Math.floor((total % 6000) / 100);
  const cs = total % 100;
  return `${mins}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

export default function Leaderboard({ game, day, mode = 'daily', best }) {
  const { user, name } = useAccount();
  const [rows, setRows] = useState(null);
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState(null);
  const [scope, setScope] = useState('daily');
  const [revision, setRevision] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  const puzzleDate = mode === 'endless' ? '1970-01-01' : utcDateIso(day);
  const effectiveScope = mode === 'endless' ? 'daily' : scope;

  useEffect(() => {
    if (!db) return;
    let current = true;
    setLoadError(null);
    setRows(null);

    const table = effectiveScope === 'daily' ? 'game_scores' : 'game_personal_bests';
    let query = db
      .from(table)
      .select('player_label,primary_score,display_metric,secondary_metric')
      .eq('game_id', game.id)
      .eq('mode', mode);

    if (effectiveScope === 'daily') {
      query = query.eq('puzzle_date', puzzleDate);
    }

    query
      .order('primary_score', { ascending: game.sortDir === 'asc' })
      .order('updated_at', { ascending: true })
      .limit(25)
      .then(({ data, error }) => {
        if (!current) return;
        if (error) {
          setLoadError(isMissingMigrationError(error) ? 'migration' : 'fetch');
          setRows([]);
        } else {
          setRows(data ?? []);
        }
      });

    return () => { current = false; };
  }, [game.id, game.sortDir, mode, puzzleDate, revision, effectiveScope]);

  const submissionKey = best ? `${best.primaryScore}:${best.displayMetric}` : '';

  useEffect(() => {
    if (!db || !user || !name || !best || best.primaryScore == null) return;
    let active = true;
    setFailed(false);
    setMessage('Syncing best score…');
    postGameScores([scoreRow(user, game.id, day, mode, best)])
      .then(() => {
        if (!active) return;
        setMessage('Your personal best is live on the leaderboard.');
        setRevision(v => v + 1);
      })
      .catch(err => {
        if (!active) return;
        setFailed(true);
        if (err?.missingSchema) {
          setMessage(`Your best is saved here. The leaderboard needs a database update (${err.code}).`);
        } else {
          setMessage(`Your best is saved here. Sync failed${err?.code ? ' (' + err.code + ')' : ''}. Try again.`);
        }
      });
    return () => { active = false; };
  }, [user, name, game.id, day, mode, submissionKey, attempt, best]);

  return (
    <section className="leaderboard" aria-label="Global leaderboard">
      <div className="leaderboard-head">
        <div>
          <h3>Leaderboard</h3>
          <p>
            {scope === 'daily' ? dateLabel(day) : 'Across all puzzles'} ·{' '}
            {game.sortDir === 'asc' ? 'Fastest time first' : 'highest score wins'}
          </p>
        </div>
        {db && mode === 'daily' && (
          <div className="arcade-tools lb-period" role="group" aria-label="Leaderboard period">
            <button aria-pressed={scope === 'daily'} onClick={() => setScope('daily')}>This puzzle</button>
            <button aria-pressed={scope === 'all'} onClick={() => setScope('all')}>All time</button>
          </div>
        )}
      </div>

      {best && <div className="lb-personal"><span>Your best on this puzzle</span><b>{best.displayMetric}</b></div>}
      {!db ? (
        <p>Global rankings are offline.</p>
      ) : (
        <>
          {loadError === 'migration' ? (
            <p className="leaderboard-note">
              Global rankings are temporarily unavailable.
            </p>
          ) : loadError === 'fetch' ? (
            <button onClick={() => setRevision(v => v + 1)}>Retry loading leaderboard</button>
          ) : rows === null ? (
            <p>Loading rankings…</p>
          ) : rows.length ? (
            <ol className="leaderboard-list">
              {rows.map((row, i) => {
                const isMe = Boolean(name && row.player_label === name);
                return (
                  <li key={`${row.player_label}-${i}`} className={isMe ? 'is-me' : ''}>
                    <span className="lb-rank">{i + 1}</span>
                    <span className="lb-player">
                      {row.player_label}
                      {isMe && <em className="lb-you">you</em>}
                    </span>
                    <span className="lb-meta">{row.secondary_metric}</span>
                    <b className="lb-score">{row.display_metric}</b>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p>No times posted yet.</p>
          )}
          {user && name && best && failed && (
            <button className="lb-retry" onClick={() => setAttempt(n => n + 1)}>Retry sync</button>
          )}
          {!user && best && (
            <p className="leaderboard-note">Your best run is saved locally. Sign in with Google above to claim your spot on the global leaderboard.</p>
          )}
          {message && <p className="leaderboard-status" role="status">{message}</p>}
        </>
      )}
    </section>
  );
}
