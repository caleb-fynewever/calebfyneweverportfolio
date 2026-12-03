import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import Games from '../../pages/Games';
import { beaconPuzzle, trailPuzzle, dayNumber } from './dailyPuzzles';
import { dispatchPuzzle, marketPuzzle } from './puzzleContent';

beforeEach(() => {
  localStorage.clear();
  jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

function start(title) {
  render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><Games /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: `Play · ${title}` }));
}

test('catalog gates gameplay and switching holiday mode preserves a draft', () => {
  const { container } = render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><Games /></MemoryRouter>);
  expect(screen.getAllByRole('button', { name: /^Play · / })).toHaveLength(4);
  expect(container.querySelector('canvas.holiday-scene')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Play · Letterlift' }));
  expect(container.querySelector('.daily-panel .holiday-scene')).toBeNull();
  fireEvent.change(screen.getByLabelText('Final word'), { target: { value: 'AB' } });
  fireEvent.click(screen.getByRole('button', { name: 'Holiday mode' }));
  expect(container.querySelector('.holiday-scene')).toBeNull();
  expect(screen.getByLabelText('Final word')).toHaveValue('AB');
  fireEvent.click(screen.getByRole('button', { name: 'All games' }));
  expect(screen.getByRole('button', { name: 'Resume · Letterlift' })).toHaveFocus();
  fireEvent.change(screen.getByLabelText('Puzzle date'), { target: { value: String(dayNumber() - 1) } });
  expect(screen.getByRole('button', { name: 'Play · Letterlift' })).toBeInTheDocument();
});

test('Trailhead blocks walls and finishes by moving through the daily maze', () => {
  start('Trailhead');
  const { route } = trailPuzzle(dayNumber());
  route.slice(1).forEach(cell => fireEvent.click(screen.getByRole('button', { name: new RegExp('^Square ' + (cell + 1) + '(,|$)') })));
  expect(screen.getByText('Trail complete')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'All games' }));
  fireEvent.click(screen.getByRole('button', { name: 'View result · Trailhead' }));
  expect(screen.getByText('Trail complete')).toBeInTheDocument();
});

test('Beacon Field accepts the unique placement', () => {
  start('Beacon Field');
  const { solution } = beaconPuzzle(dayNumber());
  expect(screen.getByRole('button', { name: 'Check grid' })).toBeDisabled();
  solution.forEach((column, row) => row > 0 && fireEvent.click(screen.getByRole('button', { name: `Row ${row + 1}, column ${column + 1}, blank` })));
  fireEvent.click(screen.getByRole('button', { name: 'Check grid' }));
  expect(screen.getByText('All beacons found')).toBeInTheDocument();
});

test('Letterlift extracts a letter and can finish with the final word', () => {
  start('Letterlift');
  const { answer, clues } = dispatchPuzzle(dayNumber());
  fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: clues[0][0] } });
  fireEvent.click(screen.getByRole('button', { name: 'Check clue 1' }));
  expect(screen.getByLabelText(`Extracted letter ${answer[0]}`)).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Final word'), { target: { value: answer } });
  fireEvent.click(screen.getByRole('button', { name: 'Decode' }));
  expect(screen.getByText('Dispatch decoded')).toBeInTheDocument();
});

test('Odd Market plays all three briefs and scores first-try orders', () => {
  start('Odd Market');
  for (const { solution } of marketPuzzle(dayNumber())) {
    solution.forEach(([name]) => fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${name} `) })));
    fireEvent.click(screen.getByRole('button', { name: 'Check basket' }));
  }
  expect(screen.getByText('Market closed')).toBeInTheDocument();
  expect(screen.getByText('9/9 stars · 3/3 orders filled')).toBeInTheDocument();
});

test('using a hint adds thirty seconds and its cooldown survives returning to the game', () => {
  start('Letterlift');
  fireEvent.click(screen.getByRole('button', { name: 'Reveal a clue (+30s)' }));
  expect(screen.getByText('Includes 30s hint penalty')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Reveal in/ })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'All games' }));
  fireEvent.click(screen.getByRole('button', { name: 'Resume · Letterlift' }));
  expect(screen.getByRole('button', { name: /Reveal in/ })).toBeDisabled();
});
