import { createContext, useContext, useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { utcDateIso } from './dailyPuzzles';
import { GAME_BY_ID, GAME_IDS } from './gameCatalog';
import googleSignInButton from '../../assets/signin-assets/google-sign-in@4x.png';

const url = process.env.REACT_APP_SUPABASE_URL;
const key = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;
export const db = url && key ? createClient(url, key, { auth: { flowType: 'pkce' } }) : null;

const Account = createContext({});
export const useAccount = () => useContext(Account);

const GUEST_PREFIX = 'cf-arcade-v3-';
const PLAYER_PREFIX = user => `cf-player-v3-${user}-`;
const KEY_PATTERN = new RegExp(`^(${GAME_IDS.join('|')})-(\\d+|endless)$`);

export function runKey(game, day, user, mode = 'daily') {
  const scope = mode === 'endless' ? 'endless' : day;
  return (user ? PLAYER_PREFIX(user) : GUEST_PREFIX) + `${game}-${scope}`;
}

export function isBetterScore(sortDir, candidate, existing) {
  if (existing == null) return true;
  return sortDir === 'desc' ? candidate > existing : candidate < existing;
}

export function isMissingMigrationError(error) {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '');
  return code === '42P01' || code === 'PGRST205' || code === 'PGRST202' || (code === '23514' && /game_(scores|progress)_(game_id_check|sort_dir_check|check)/i.test(msg));
}

export function scoreRow(user, gameId, day, mode, result) {
  const game = GAME_BY_ID[gameId];
  return {
    player_id: user,
    game_id: gameId,
    mode,
    puzzle_date: mode === 'endless' ? '1970-01-01' : utcDateIso(day),
    primary_score: Math.max(0, Math.round(result.primaryScore)),
    sort_dir: game.sortDir,
    display_metric: String(result.displayMetric || '').slice(0, 40),
    secondary_metric: String(result.secondaryMetric || '').slice(0, 64),
    elapsed_seconds: Math.max(0, Math.round(result.elapsedSeconds ?? 0)),
  };
}

export async function postGameScores(scores) {
  if (!db || !scores.length) return;
  for (const score of scores) {
    const { error } = await db.rpc('submit_game_score', {
      p_game_id: score.game_id, p_mode: score.mode, p_puzzle_date: score.puzzle_date,
      p_primary_score: score.primary_score, p_sort_dir: score.sort_dir,
      p_display_metric: score.display_metric, p_secondary_metric: score.secondary_metric,
      p_elapsed_seconds: score.elapsed_seconds,
    });
    if (error) {
      if (isMissingMigrationError(error)) {
        const err = new Error('MISSING_SCHEMA');
        err.missingSchema = true;
        err.code = error.code;
        throw err;
      }
      throw error;
    }
  }
}

async function restore(user) {
  const today = Math.floor(Date.now() / 86400000);
  const { data, error } = await db
    .from('game_progress')
    .select('game_id,day,run')
    .eq('player_id', user)
    .gte('day', today - 13);
  if (error) throw error;

  const latest = new Map();
  for (const row of data) {
    if (!GAME_BY_ID[row.game_id]) continue;
    const mode = row.day === 0 ? 'endless' : 'daily';
    const k = runKey(row.game_id, row.day, user, mode);
    latest.set(k, row.run);
    let local = null;
    try { local = JSON.parse(localStorage.getItem(k)); } catch { local = null; }
    if (!local || ((!local.best || row.run.best) && (row.run.savedAt || 0) >= (local.savedAt || 0))) {
      try { localStorage.setItem(k, JSON.stringify(row.run)); } catch { /* Optional storage */ }
    }
  }

  const upload = [];
  const claimed = [];
  const scores = [];
  const prefix = PLAYER_PREFIX(user);

  for (const k of Object.keys(localStorage)) {
    const isGuest = k.startsWith(GUEST_PREFIX);
    if (!isGuest && !k.startsWith(prefix)) continue;
    const match = k.slice(isGuest ? GUEST_PREFIX.length : prefix.length).match(KEY_PATTERN);
    if (!match) continue;
    const [, game, scope] = match;
    const mode = scope === 'endless' ? 'endless' : 'daily';
    const numericDay = mode === 'endless' ? 0 : Number(scope);
    const dest = runKey(game, numericDay, user, mode);
    if (isGuest && localStorage.getItem(dest)) continue;
    let run = null;
    try { run = JSON.parse(localStorage.getItem(k)); } catch { run = null; }
    if (!run || !run.started) continue;

    const best = run.best || run.result;
    if (best && best.primaryScore != null && (mode === 'endless' || (numericDay >= today - 13 && numericDay <= today))) {
      scores.push(scoreRow(user, game, numericDay, mode, best));
    }
    if (isGuest) {
      try { localStorage.setItem(dest, JSON.stringify(run)); } catch { /* Optional storage */ }
      claimed.push(k);
    }
    if (!latest.has(dest) || (run.savedAt || 0) > (latest.get(dest)?.savedAt || 0)) {
      upload.push({ player_id: user, game_id: game, day: numericDay, run });
    }
  }

  if (upload.length) {
    const { error: upErr } = await db.from('game_progress').upsert(upload);
    if (upErr && !isMissingMigrationError(upErr)) throw upErr;
  }
  if (scores.length) {
    try {
      await postGameScores(scores);
    } catch (err) {
      if (!err.missingSchema) throw err;
    }
  }
  claimed.forEach(k => localStorage.removeItem(k));
}

export function AccountProvider({ children }) {
  const [user, setUser] = useState(null);
  const [name, setName] = useState('');
  const [ready, setReady] = useState(!db);
  const [error, setError] = useState('');
  const [version, reload] = useState(0);

  useEffect(() => {
    if (!db) return;
    const { data } = db.auth.onAuthStateChange((_, session) => {
      setUser(session?.user.id || null);
      if (!session) setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    setName('');
    setError('');
    if (!user) return;
    setReady(false);
    (async () => {
      const { data, error: profErr } = await db.from('game_profiles').select('username').eq('player_id', user).maybeSingle();
      if (profErr) throw profErr;
      if (data && active) {
        await restore(user);
        if (active) setName(data.username);
      }
      if (active) setReady(true);
    })().catch(() => {
      if (active) setError('could not load your profile or saved games.');
    });
    return () => { active = false; };
  }, [user, version]);

  return (
    <Account.Provider value={{ user, name, ready, error, retry: () => reload(v => v + 1) }}>
      {children}
    </Account.Provider>
  );
}

export function AccountControls({ game, day }) {
  const { user, name, ready, error, retry } = useAccount();
  const [draft, setDraft] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function act(event) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      if (!db) {
        setMessage('online accounts are unavailable on this build.');
        return;
      }
      if (!user) {
        if (game) sessionStorage.setItem('cf-login-return', JSON.stringify({ id: game, day }));
        const { error: authErr } = await db.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: window.location.origin + '/games/' },
        });
        if (authErr) throw authErr;
      } else {
        const { error: insErr } = await db.from('game_profiles').insert({ player_id: user, username: draft.trim() });
        if (insErr?.code === '23505') {
          setMessage('that username is taken dude. try another.');
          return;
        }
        if (insErr) throw insErr;
        retry();
      }
    } catch {
      setMessage('account request failed sorry. please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="game-account">
      {!user && (
        <button
          type="button"
          onClick={act}
          disabled={busy}
          className="google-sign-in-button"
          aria-label="Sign in with Google"
        >
          <img src={googleSignInButton} alt="" width="180" height="40" />
        </button>
      )}
      {user && (
        <>
          <strong>{name || 'Google account'}</strong>{' '}
          <button
            onClick={async () => {
              const { error: outErr } = await db.auth.signOut();
              setDraft('');
              setMessage(outErr ? 'sign-out failed sorry. try again.' : '');
            }}
          >
            Sign out
          </button>
        </>
      )}
      {user && ready && !name && (
        <form onSubmit={act}>
          <label>
            choose your leaderboard username please{' '}
            <input
              required
              pattern="[A-Za-z0-9_]{3,20}"
              minLength={3}
              maxLength={20}
              value={draft}
              onChange={e => setDraft(e.target.value)}
            />
          </label>
          <button disabled={busy}>save username</button>
        </form>
      )}
      {error && (
        <p role="status">
          {error} <button onClick={retry}>retry</button>
        </p>
      )}
      {message && <p role="status">{message}</p>}
    </div>
  );
}
