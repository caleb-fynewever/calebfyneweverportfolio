import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const url = process.env.REACT_APP_SUPABASE_URL;
const key = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;
const db = url && key ? createClient(url, key, { auth: { flowType: 'pkce' } }) : null;

export function formatTime(seconds) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

export default function Leaderboard({ game, day, run }) {
  const [user, setUser] = useState(null);
  const [rows, setRows] = useState(null);
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState(false);
  const [scope, setScope] = useState('daily');
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const puzzleDate = new Date(day * 86400000).toISOString().slice(0, 10);

  useEffect(() => {
    if (!db) return;
    const { data } = db.auth.onAuthStateChange((_, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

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

  async function login() {
    setBusy(true);
    try {
      sessionStorage.setItem('cf-login-return', JSON.stringify({ id: game.id, day }));
      const { error } = await db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + '/games/' } });
      if (error) throw error;
    } catch {
      setMessage('Google sign-in could not start. Please try again.');
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    try {
      const { error } = await db.from('puzzle_scores').insert({
        player_id: user.id, game_id: game.id, puzzle_date: puzzleDate,
        elapsed_seconds: run.seconds, hint_count: run.hints,
      });
      if (error && error.code !== '23505') throw error;
      setMessage(error ? 'Your time is already on this board.' : 'Your time is saved.');
      setRevision(value => value + 1);
    } catch {
      setMessage('Couldn’t save your time. Your result is on this device. Try again.');
    } finally { setBusy(false); }
  }

  return <section className="leaderboard" aria-label="Global leaderboard">
    <h3>Leaderboard</h3><p>{game.title} · {scope === 'daily' ? puzzleDate : 'Personal bests'} · fastest times worldwide</p>
    {db && <div className="arcade-tools" aria-label="Leaderboard period">
      <button aria-pressed={scope === 'daily'} onClick={() => setScope('daily')}>This puzzle</button>
      <button aria-pressed={scope === 'all'} onClick={() => setScope('all')}>All time</button>
    </div>}
    {!db ? <p>Online rankings open once the leaderboard is connected. Your time is saved on this device.</p> : <>
      {loadError ? <button onClick={() => setRevision(value => value + 1)}>Retry loading times</button> : rows === null ? <p>Loading times…</p> : rows.length ? <ol>{rows.map((row, i) => <li key={i}><span>{row.player_label}</span><b>{formatTime(row.total_seconds)}</b></li>)}</ol> : <p>No times posted yet.</p>}
      {user ? <div className="arcade-tools">
        {run.result && <button disabled={busy} onClick={save}>Save my time</button>}
        <button disabled={busy} onClick={async () => { const { error } = await db.auth.signOut(); setMessage(error ? 'Couldn’t sign out. Try again.' : 'Signed out.'); }}>Sign out</button>
      </div> : <button disabled={busy} onClick={login}>Sign in with Google</button>}
      {message && <p role="status">{message}</p>}
    </>}
  </section>;
}
