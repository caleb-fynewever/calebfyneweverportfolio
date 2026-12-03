import { createContext, useContext, useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const url = process.env.REACT_APP_SUPABASE_URL;
const key = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;
export const db = url && key ? createClient(url,key,{auth:{flowType:'pkce'}}) : null;
const Account = createContext({});
export const useAccount = () => useContext(Account);
export const runKey = (game,day,user) => (user ? 'cf-player-'+user+'-' : 'cf-arcade-v2-') + game+'-'+day;

export async function postTimes(scores) {
  for (const score of scores) {
    const {error} = await db.from('puzzle_scores').insert(score);
    if (error && error.code !== '23505') throw error;
  }
}

export function scoreRow(user, game, day, run) {
  return {player_id:user, game_id:game, puzzle_date:new Date(day * 86400000).toISOString().slice(0,10),
    elapsed_seconds:run.seconds, hint_count:run.hints};
}

async function restore(user) {
  const {data,error} = await db.from('game_progress').select('game_id,day,run').eq('player_id',user).gte('day',Math.floor(Date.now()/86400000)-13);
  if (error) throw error;
  const latest = new Map();
  for (const row of data) {
    const k = runKey(row.game_id,row.day,user);
    latest.set(k,row.run);
    const local = JSON.parse(localStorage.getItem(k));
    if (!local || ((!local.result || row.run.result) && (row.run.savedAt || 0) >= (local.savedAt || 0))) localStorage.setItem(k,JSON.stringify(row.run));
  }
  const upload = [];
  const claimed = [];
  const scores = [];
  const today = Math.floor(Date.now()/86400000);
  for (const k of Object.keys(localStorage)) {
    const prefix = 'cf-player-'+user+'-';
    const guest = k.startsWith('cf-arcade-v2-');
    if (!guest && !k.startsWith(prefix)) continue;
    const match = k.slice(guest ? 'cf-arcade-v2-'.length : prefix.length).match(/^(trailhead|letterlift|beacon-field|odd-market)-(\d+)$/);
    if (!match) continue;
    const [,game,day] = match;
    const dest = runKey(game,day,user);
    if (guest && localStorage.getItem(dest)) continue;
    const run = JSON.parse(localStorage.getItem(k));
    if (!run || !run.started) continue;
    if (run.autoPost && run.result && Number(day) >= today - 13 && Number(day) <= today) scores.push(scoreRow(user,game,Number(day),run));
    if (guest) { localStorage.setItem(dest,JSON.stringify(run)); claimed.push(k); }
    if (!latest.has(dest) || (run.savedAt || 0) > (latest.get(dest).savedAt || 0)) upload.push({player_id:user,game_id:game,day:Number(day),run});
  }
  if (upload.length) {
    const {error} = await db.from('game_progress').upsert(upload);
    if (error) throw error;
  }
  if (scores.length) await postTimes(scores);
  claimed.forEach(k => localStorage.removeItem(k));
}

export function AccountProvider({children}) {
  const [user,setUser] = useState(null);
  const [name,setName] = useState('');
  const [ready,setReady] = useState(!db);
  const [error,setError] = useState('');
  const [version,reload] = useState(0);
  useEffect(() => {
    if (!db) return;
    const {data} = db.auth.onAuthStateChange((_,session) => { setUser(session?.user.id || null); if (!session) setReady(true); });
    return () => data.subscription.unsubscribe();
  },[]);
  useEffect(() => {
    let active = true;
    setName(''); setError('');
    if (!user) return;
    setReady(false);
    (async () => {
      const {data,error} = await db.from('game_profiles').select('username').eq('player_id',user).maybeSingle();
      if (error) throw error;
      if (data && active) { await restore(user); if (active) setName(data.username); }
      if (active) setReady(true);
    })().catch(() => { if (active) setError('Could not load your profile or saved games.'); });
    return () => { active=false; };
  },[user,version]);
  return <Account.Provider value={{user,name,ready,error,retry:()=>reload(v=>v+1)}}>{children}</Account.Provider>;
}

export function AccountControls({game,day}) {
  const {user,name,ready,error,retry} = useAccount();
  const [draft,setDraft] = useState('');
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);
  async function act(event) {
    event.preventDefault(); setBusy(true); setMessage('');
    try {
      if (!db) { setMessage('Online accounts are unavailable on this build.'); return; }
      if (!user) {
        if (game) sessionStorage.setItem('cf-login-return',JSON.stringify({id:game,day}));
        const {error} = await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.origin+'/games/'}});
        if (error) throw error;
      } else {
        const {error} = await db.from('game_profiles').insert({player_id:user,username:draft.trim()});
        if (error?.code==='23505') { setMessage('That username is taken. Try another.'); return; }
        if (error) throw error;
        retry();
      }
    } catch { setMessage('Account request failed. Please try again.'); }
    finally { setBusy(false); }
  }
  return <div className="game-account">
    {!user && <button onClick={act} disabled={busy}>Sign in with Google</button>}
    {user && <><strong>{name || 'Google account'}</strong> <button onClick={async()=>{const {error}=await db.auth.signOut();setDraft('');setMessage(error?'Sign-out failed. Try again.':'');}}>Sign out</button></>}
    {user && ready && !name && <form onSubmit={act}><label>Choose your leaderboard username <input required pattern="[A-Za-z0-9_]{3,20}" minLength={3} maxLength={20} value={draft} onChange={e=>setDraft(e.target.value)} /></label><small>3–20 letters, numbers or underscores. Your name appears on public rankings.</small><button disabled={busy}>Save username</button></form>}
    {error && <p role="status">{error} <button onClick={retry}>Retry</button></p>}
    {message && <p role="status">{message}</p>}
  </div>;
}
