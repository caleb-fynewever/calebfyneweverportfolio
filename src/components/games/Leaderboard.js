import { useEffect, useState } from 'react';
import { db, useAccount, postTimes, scoreRow } from './GameAccount';

export function formatTime(seconds) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

export default function Leaderboard({ game, day, run }) {
  const {user,name} = useAccount();
  const [rows, setRows] = useState(null);
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState(false);
  const [scope, setScope] = useState('daily');
  const [revision, setRevision] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const puzzleDate = new Date(day * 86400000).toISOString().slice(0, 10);

  useEffect(() => {
    if (!db) return;
    let current = true;
    setLoadError(false);
    setRows(null);
    const table = scope === 'daily' ? 'puzzle_scores' : 'puzzle_personal_bests';
    let query = db.from(table).select('player_label,total_seconds').eq('game_id', game.id);
    if (scope === 'daily') query = query.eq('puzzle_date', puzzleDate);
    query.order('total_seconds').order('created_at').limit(25)
      .then(({ data, error }) => {
        if (!current) return;
        setLoadError(Boolean(error));
        setRows(data ?? []);
      });
    return () => { current = false; };
  }, [game.id, puzzleDate, revision, scope]);

  useEffect(() => {
    if (!db || !user || !name || !run.result || (!run.autoPost && !attempt)) return;
    let active = true;
    setFailed(false);
    setMessage('Saving your time…');
    postTimes([scoreRow(user, game.id, day, run)]).then(() => {
      if (!active) return;
      setMessage('Your time is on the leaderboard.');
      setRevision(value => value + 1);
    }).catch(() => {
      if (!active) return;
      setFailed(true);
      setMessage('Your finish is saved on this device. Leaderboard sync is pending.');
    });
    return () => { active = false; };
  }, [user, name, game.id, day, run, attempt]);

  return <section className="leaderboard" aria-label="Global leaderboard">
    <h3>Leaderboard</h3><p>{game.title} · {scope === 'daily' ? puzzleDate : 'Personal bests'} · fastest times worldwide</p>
    {db && <div className="arcade-tools" aria-label="Leaderboard period">
      <button aria-pressed={scope === 'daily'} onClick={() => setScope('daily')}>This puzzle</button>
      <button aria-pressed={scope === 'all'} onClick={() => setScope('all')}>All time</button>
    </div>}
    {!db ? <p>Online rankings open once the leaderboard is connected. Your time is saved on this device.</p> : <>
      {loadError ? <button onClick={() => setRevision(value => value + 1)}>Retry loading times</button> : rows === null ? <p>Loading times…</p> : rows.length ? <ol>{rows.map((row, i) => <li key={i}><span>{row.player_label}</span><b>{formatTime(row.total_seconds)}</b></li>)}</ol> : <p>No times posted yet.</p>}
      {user && name && run.result && (failed || (!run.autoPost && !attempt)) && <button onClick={() => setAttempt(n => n + 1)}>{failed ? 'Retry sync' : 'Post previous result'}</button>}
      {!user && run.autoPost && <p>Your time is saved here. Sign in to post it to the leaderboard.</p>}
      {message && <p role="status">{message}</p>}
    </>}
  </section>;
}
