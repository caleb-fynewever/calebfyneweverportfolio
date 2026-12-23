import { useEffect, useRef } from 'react';
import GameCover from './GameCover';
import { birdRounds } from './engines/rareBirdEngine';
import { formatCentis, formatTime } from './Leaderboard';
import { pixelPack } from './pixelPuzzles';

function ResultBreakdown({ id, day, draft, outcome }) {
  if (id === 'ridge-run' && draft.attempts?.length) {
    const fastest = Math.min(...draft.attempts);
    return (
      <dl className="result-stats" aria-label="Run times">
        {draft.attempts.map((time, i) => (
          <div className={time === fastest ? 'highlight' : ''} key={i}>
            <dt>run {i + 1}{time === fastest ? ' · fastest' : ''}</dt>
            <dd>{formatCentis(time)}</dd>
          </div>
        ))}
      </dl>
    );
  }

  if (id === 'rare-bird' && draft.picks?.length) {
    const rounds = birdRounds(day);
    return (
      <details className="result-review">
        <summary>review your five answers</summary>
        <ol>
          {rounds.map(({ prompt, best }, i) => {
            const pick = draft.picks[i];
            if (!pick) return null;
            const example = pick.name !== best.name && pick.points < best.points * (pick.double ? 2 : 1);
            return (
              <li key={prompt}>
                <span>{prompt}<strong>{pick.name}</strong>
                  {example && <small>Top answer · {best.name} ({best.points} base pts)</small>}
                </span>
                <b title={pick.double ? 'Includes a bonus from the previous scoring rules' : undefined}>{pick.points} pts</b>
              </li>
            );
          })}
        </ol>
        {draft.picks.some(pick => pick.double) && <p className="result-legacy">This saved score includes a bonus from the previous scoring rules.</p>}
      </details>
    );
  }

  if (id === 'word-spool' || id === 'stamp-works') {
    return (
      <>
        <dl className="result-stats" aria-label="Time breakdown">
          <div><dt>solve time</dt><dd>{formatTime(outcome.elapsedSeconds)}</dd></div>
          <div><dt>penalty</dt><dd>+{draft.penalty ?? Math.max(0, outcome.primaryScore - outcome.elapsedSeconds)}s</dd></div>
        </dl>
        {id === 'word-spool' && (
          <ul className="result-words" aria-label="Solved words">
            {pixelPack(day).spool.map(({ word }) => <li key={word}>{word}</li>)}
          </ul>
        )}
        {id === 'stamp-works' && draft.ink && (
          <div className="result-stamp" role="img" aria-label="Your finished stamp">
            {Array.from({ length: 25 }, (_, i) => <i key={i} className={draft.ink.includes(i) ? 'inked' : ''} />)}
          </div>
        )}
      </>
    );
  }

  return <p>{outcome.detail || outcome.secondaryMetric}</p>;
}

export default function GameResult({ game, day, draft, outcome, best, focusOnMount, onReplay, onShare, onBack, shareText }) {
  const title = useRef(null);
  useEffect(() => {
    if (focusOnMount) title.current?.focus();
  }, [focusOnMount]);

  const points = game.sortDir === 'desc';
  const isBest = best?.primaryScore === outcome.primaryScore;
  return (
    <section className="daily-result" aria-labelledby="result-title">
      <div className="result-hero">
        <div className="result-art"><GameCover id={game.id} crop /></div>
        <div className="result-score">
          <h3 ref={title} id="result-title" tabIndex={-1}>{outcome.title}</h3>
          <div className="finish-clock" aria-label={`Final ${points ? 'score' : 'time'} ${outcome.displayMetric}`}>
            {outcome.displayMetric}
          </div>
          {isBest ? <p>Your best for this date</p> : best && <p>Daily best · {best.displayMetric}</p>}
        </div>
      </div>
      <div className="result-body">
        {points && <p className="result-summary">{outcome.secondaryMetric}</p>}
        <ResultBreakdown id={game.id} day={day} draft={draft} outcome={outcome} />
        <div className="result-actions">
          <button className="game-primary" onClick={onShare}>copy result</button>
          {onReplay && <button className="game-secondary" onClick={onReplay}>play again</button>}
          {onBack && <button className="game-text-button" onClick={onBack}>all games</button>}
        </div>
        {shareText && <p className="share-status" role="status">{shareText}</p>}
      </div>
    </section>
  );
}
