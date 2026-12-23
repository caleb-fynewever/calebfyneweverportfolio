import { useEffect, useRef, useState } from 'react';
import { birdRounds, findBird } from './engines/rareBirdEngine';
import GameCover from './GameCover';

export default function RareBird({ day, draft, onDraft, onComplete }) {
  const [rounds] = useState(() => birdRounds(day));
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');
  const { picks: savedPicks = [], reveal } = draft || {};
  // An unfinished run uses the current rules when resumed.
  const picks = savedPicks.map(pick => pick.double ? { name: pick.name, points: pick.points / 2 } : pick);
  const index = picks.length - (reveal ? 1 : 0);
  const round = rounds[index];
  const last = picks[index];
  const score = picks.reduce((sum, pick) => sum + pick.points, 0);
  const answer = findBird(round, input);
  const shownAnswer = reveal ? findBird(round, last.name) : answer;
  const bonusPoints = round.bonus.filter(letter => shownAnswer?.letters.includes(letter)).length * 15;
  const topPick = reveal && last.points === round.best.points;

  const answerInput = useRef(null);
  const revealTitle = useRef(null);
  const previousReveal = useRef(reveal);
  useEffect(() => {
    if (previousReveal.current !== reveal) {
      if (reveal) revealTitle.current?.focus({ preventScroll: true });
      else answerInput.current?.focus({ preventScroll: true });
    }
    previousReveal.current = reveal;
  }, [reveal]);

  function lock(skip) {
    if (!skip && !answer) {
      setMessage('That answer isn’t in this category’s list. Try another or pass.');
      answerInput.current?.focus();
      return;
    }
    const pick = skip ? { name: 'Pass', points: 0 } :
      { name: answer.name, points: answer.points };
    onDraft({ picks: [...picks, pick], reveal: true });
    setInput('');
    setMessage('');
  }

  function next() {
    if (picks.length < rounds.length) {
      onDraft({ picks, reveal: false });
      return;
    }
    const maxScore = rounds.reduce((sum, r) => sum + r.best.points, 0);
    const marks = picks.map((pick, i) => {
      if (!pick.points) return '⬜';
      return pick.points === rounds[i].best.points ? '🟨' : '🟩';
    });
    const topPicks = marks.filter(mark => mark === '🟨').length;
    onComplete({ picks, reveal }, score, 'flock complete', topPicks + '/5 top picks · ' + maxScore + ' possible pts', marks.join(''));
  }

  return (
    <div className="game-stage bird-play">
      <div className="arcade-hud">
        <div className="hud-progress">
          <span>prompt {index + 1} / {rounds.length}</span>
          <span className="progress-pixels" aria-hidden="true">
            {rounds.map(({ prompt }, i) => <i key={prompt} className={picks[i] ? 'filled' : i === index ? 'current' : ''} />)}
          </span>
        </div>
        <strong>{score} pts</strong>
      </div>
      <div className="bird-scene"><GameCover id="rare-bird" /></div>
      <div className="stage-body bird-question">
        <h3>Name {round.prompt}</h3>
        <div className="bonus-letters">
          <span>bonus letters<br /><small>+15 each</small></span>
          {round.bonus.map(letter => <b className={shownAnswer?.letters.includes(letter) ? 'found' : ''} key={letter}>{letter}</b>)}
        </div>
        {reveal ? (
          <div className="bird-reveal">
            <div className="bird-answer-score">
              <h4 ref={revealTitle} tabIndex={-1}>{last.name}</h4>
              <strong>+{last.points} pts</strong>
            </div>
            {shownAnswer && <p>{shownAnswer.points - bonusPoints} letter points · {bonusPoints} bonus</p>}
            <p>{topPick ? 'Top pick!' : 'Best possible score · ' + round.best.points + ' pts'}</p>
            <button className="game-primary" onClick={next}>{picks.length === rounds.length ? 'see results' : 'next prompt'} <span aria-hidden="true">▶</span></button>
          </div>
        ) : (
          <form className="bird-form" onSubmit={event => { event.preventDefault(); lock(false); }}>
            <label htmlFor="bird-answer">Your answer</label>
            <input id="bird-answer" ref={answerInput} placeholder="Type an answer…" autoComplete="off" maxLength={60}
              spellCheck={false} aria-invalid={Boolean(message)} aria-describedby="bird-feedback"
              value={input} onChange={event => { setInput(event.target.value); setMessage(''); }} />
            <p id="bird-feedback" className={message ? 'bird-error' : ''} role="status">
              {message || (answer ? answer.name + ' · ' + answer.points + ' pts' : 'Unique letters earn 3 pts. J, Q, X and Z earn 10.')}
            </p>
            <div className="stage-actions bird-actions">
              <button type="button" className="game-text-button" onClick={() => lock(true)}>pass</button>
              <button className="game-primary" disabled={!input.trim()}>lock in</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
