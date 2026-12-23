import { useCallback, useEffect, useRef, useState } from 'react';
import { db, isBetterScore, runKey, useAccount } from './GameAccount';
import Leaderboard from './Leaderboard';
import GameResult from './GameResult';
import { dateLabel } from './dailyPuzzles';
import PixelTitle from './PixelTitle';
import PixelGame from './PixelGame';
import RidgeRun from './RidgeRun';
import RareBird from './RareBird';

const players = {
  'ridge-run': RidgeRun,
  'rare-bird': RareBird,
  'word-spool': PixelGame,
  'stamp-works': PixelGame,
};

export function readRun(id, day, user, mode = 'daily') {
  try {
    return JSON.parse(localStorage.getItem(runKey(id, day, user, mode)));
  } catch {
    return null;
  }
}

export default function DailyGame({ game, day, onBack }) {
  const { user } = useAccount();
  const mode = 'daily';
  const key = runKey(game.id, day, user);
  const [run, setRun] = useState(() => readRun(game.id, day, user) || { started: Date.now() });
  const [attempt, setAttempt] = useState(0);
  const [shareText, setShareText] = useState('');
  const [syncError, setSyncError] = useState(false);
  const [latestOutcome, setLatestOutcome] = useState(null);
  const Player = players[game.id];
  const heading = useRef(null);
  useEffect(() => {
    if (attempt) heading.current?.focus();
  }, [attempt]);
  useEffect(() => {
    if (!run.savedAt) return;
    try { localStorage.setItem(key, JSON.stringify(run)); } catch { /* Play offline. */ }
    if (!user || !db) return;
    let active = true;
    db.from('game_progress').upsert({ player_id: user, game_id: game.id, day, run })
      .then(({ error }) => { if (active) setSyncError(Boolean(error)); });
    return () => { active = false; };
  }, [run, key, user, game.id, day]);
  const saveDraft = draft => setRun(prev => ({ ...prev, draft, savedAt: Date.now() }));
  const handleFinish = useCallback(outcome => {
    setLatestOutcome(outcome);
    setRun(prev => ({
      ...prev, best: isBetterScore(game.sortDir, outcome.primaryScore, prev.best?.primaryScore) ? outcome : prev.best,
      lastResult: outcome, savedAt: Date.now()
    }));
  }, [game.sortDir]);
  function complete(draft, score, title, secondaryMetric, summary) {
    const displayMetric = score + ' pts';
    saveDraft({ ...draft, done: true });
    handleFinish({
      title, primaryScore: score, displayMetric, secondaryMetric,
      elapsedSeconds: Math.min(1296000, Math.max(0, Math.round((Date.now() - run.started) / 1000))),
      share: displayMetric + '\n' + summary,
    });
  }

  function replay() {
    setRun(prev => ({ ...prev, started: Date.now(), draft: null, savedAt: Date.now() }));
    setLatestOutcome(null); setShareText(''); setAttempt(n => n + 1);
  }

  async function share() {
    const source = latestOutcome || run.lastResult || run.best;
    if (!source) return;
    const scopeLabel = mode === 'endless' ? 'Endless' : dateLabel(day);
    const text = `${game.title} · ${scopeLabel}\n${source.share}\n${window.location.origin}/games`;
    try {
      await navigator.clipboard.writeText(text);
      setShareText('result copied to clipboard.');
    } catch {
      setShareText(text);
    }
  }

  const summaryOutcome = latestOutcome || run.lastResult || run.best;
  const displayResult = run.draft?.done && summaryOutcome;

  return (
    <section className="daily-panel" aria-labelledby="daily-title" data-game={game.id}>
      <header className="panel-top">
        <h2 id="daily-title" className="module-title" ref={heading} tabIndex={-1}><PixelTitle>{game.title}</PixelTitle></h2>
        <p className="daily-category">{game.category} · {dateLabel(day)}</p>
      </header>

      {!displayResult && <><p className="game-description">{game.rules}</p>
        <details className="arcade-help">
          <summary>how to play</summary>
          <p>{game.help}</p>
        </details></>}

      {!displayResult && (
        <Player key={attempt} id={game.id} day={day} draft={run.draft} onDraft={saveDraft}
          onFinish={handleFinish} onComplete={complete} />
      )}

      {displayResult && (
        <GameResult game={game} day={day} draft={run.draft} outcome={summaryOutcome} best={run.best}
          focusOnMount={Boolean(latestOutcome)} onReplay={game.maxAttempts ? undefined : replay}
          onShare={share} onBack={onBack} shareText={shareText} />
      )}

      {syncError && (
        <p className="arcade-feedback" role="status">
          sync error with the server, but don't worry it's saved locally
        </p>
      )}

      <Leaderboard game={game} day={day} mode={mode} best={run.best} showPersonalBest={!displayResult} />
    </section>
  );
}
