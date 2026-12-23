import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import DailyGame, { readRun } from './DailyGame';
import { GAME_BY_ID } from './gameCatalog';
import { birdRounds, findBird } from './engines/rareBirdEngine';

const day = 20810;
const play = id => render(<DailyGame game={GAME_BY_ID[id]} day={day} />);
const click = name => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => localStorage.clear());

test('Rare Bird has reproducible dates with distinct challenges across a year', () => {
  expect(birdRounds(day)).toEqual(birdRounds(day));
  const archive = new Set(Array.from({ length: 365 }, (_, offset) => JSON.stringify(birdRounds(day - offset))));
  expect(archive.size).toBe(365);
});

test('Rare Bird accepts aliases and gives all bonuses to playable answers', () => {
  for (let i = 0; i < 25; i++) {
    const rounds = birdRounds(day + i);
    expect(new Set(rounds.map(round => round.prompt)).size).toBe(5);
    for (const round of rounds) {
      expect(round.bonus).toHaveLength(3);
      expect(findBird(round, round.best.name.toLowerCase())).toBe(round.best);
      for (const answer of round.answers) {
        for (const spelling of answer.accepted) expect(findBird(round, spelling)).toBe(answer);
      }
      for (const letter of round.bonus) expect(round.answers.some(a => a.letters.includes(letter))).toBe(true);
    }
  }
});

test('Rare Bird saves a reveal, totals the five answers and preserves the best on a lower replay', () => {
  const id = 'rare-bird';
  let app = play(id);
  const type = value => fireEvent.change(screen.getByRole('textbox'), { target: { value } });
  type('not a match');
  click('lock in');
  expect(screen.getByText(/isn’t in this category’s list/)).toBeVisible();
  const rounds = birdRounds(day);
  rounds.forEach(({ best }, i) => {
    type(best.name);
    click('lock in');
    if (i === 0) {
      app.unmount();
      app = play(id);
    }
    click(i === 4 ? 'see results' : 'next prompt');
    expect(screen.queryByText(/boost/)).toBeNull();
  });
  const score = rounds.reduce((sum, r) => sum + r.best.points, 0);
  expect(screen.getByLabelText('Final score ' + score + ' pts')).toBeVisible();
  expect(screen.getByRole('heading', { name: 'flock complete' })).toHaveFocus();
  app.unmount();
  play(id);
  fireEvent.click(screen.getByText('review your five answers'));
  expect(screen.getByText(rounds[0].best.name)).toBeVisible();
  click('play again');
  expect(screen.getByRole('heading', { name: 'rare bird' })).toHaveFocus();
  for (let i = 0; i < 5; i++) {
    click('pass');
    click(i === 4 ? 'see results' : 'next prompt');
  }
  expect(screen.getByLabelText('Final score 0 pts')).toBeVisible();
  expect(screen.getByText('Daily best · ' + score + ' pts')).toBeVisible();
  expect(readRun(id, day).best.primaryScore).toBe(score);
});

test('an unfinished Rare Bird run resumes without its old double bonus', () => {
  const id = 'rare-bird';
  const rounds = birdRounds(day);
  const first = rounds[0].best;
  localStorage.setItem('cf-arcade-v3-' + id + '-' + day, JSON.stringify({
    started: Date.now(),
    draft: { picks: [{ name: first.name, points: first.points * 2, double: true }], reveal: true },
  }));

  play(id);
  expect(screen.getByText('+' + first.points + ' pts')).toBeVisible();
  click('next prompt');
  expect(readRun(id, day).draft.picks).toEqual([{ name: first.name, points: first.points }]);
});
