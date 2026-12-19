import { useCallback, useEffect, useState } from 'react';
import { db, isBetterScore, runKey, useAccount } from './GameAccount';
import Leaderboard, { formatTime } from './Leaderboard';
import { dateLabel } from './dailyPuzzles';
import PixelGame from './PixelGame';
import RidgeRun from './RidgeRun';

export function readRun(id, day, user, mode = 'daily') {
  try {
    return JSON.parse(localStorage.getItem(runKey(id, day, user, mode)));
  } catch {
    return null;
  }
}

export default function DailyGame({ game, day }) {
  const { user } = useAccount();
  const mode = 'daily';
  const key = runKey(game.id, day, user);
  const [run, setRun] = useState(() => readRun(game.id, day, user) || { started: Date.now() });
  const [attempt, setAttempt] = useState(0);
  const [shareText, setShareText] = useState('');
  const [syncError, setSyncError] = useState(false);
  const [latestOutcome, setLatestOutcome] = useState(null);
  const effectiveDay = day;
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
  function replay() {
    setRun(prev => ({ ...prev, draft: null, savedAt: Date.now() }));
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
  const clockOutcome = game.maxAttempts ? (run.best || summaryOutcome) : summaryOutcome;
  const displayResult = run.draft?.done && summaryOutcome;

  return (
    <section className="daily-panel" aria-labelledby="daily-title" data-game={game.id}>
      <div className="panel-top">
        <div>
          <p className="daily-category">{game.category}</p>
          <h2 id="daily-title" className="module-title">{game.title}</h2>
        </div>

      </div>

      {!displayResult && <><p className="game-description">{game.rules}</p>
        <details className="arcade-help">
          <summary>how to play</summary>
          <p>{game.help}</p>
        </details></>}

      {game.id === 'ridge-run' ? (
        <RidgeRun key={attempt} day={effectiveDay} draft={run.draft} onDraft={saveDraft} onFinish={handleFinish} />
      ) : (
        <PixelGame key={attempt} id={game.id} day={effectiveDay} draft={run.draft} onDraft={saveDraft} onFinish={handleFinish} />
      )}

      {displayResult && (
        <div className="daily-result">
          <p className="finish-date">{dateLabel(day)}</p>
          <h3 role="status">{summaryOutcome.title}</h3>
          <div className="finish-clock" aria-label={`Final time ${clockOutcome.displayMetric}`}>{clockOutcome.displayMetric}</div>
          <p>{game.maxAttempts ? summaryOutcome.detail : `${formatTime(summaryOutcome.elapsedSeconds)} elapsed · ${summaryOutcome.secondaryMetric}`}</p>
          <div className="result-actions">
            {!game.maxAttempts && run.draft?.done && <button className="game-text-button" onClick={replay}>play again</button>}
            <button className="game-text-button" onClick={share}>copy result</button>
          </div>
          {shareText && <p className="share-status" role="status">{shareText}</p>}
        </div>
      )}

      {syncError && (
        <p className="arcade-feedback" role="status">
          sync error with the server, but don't worry it's saved locally
        </p>
      )}

      <Leaderboard game={game} day={day} mode={mode} best={run.best} />
    </section>
  );
}
