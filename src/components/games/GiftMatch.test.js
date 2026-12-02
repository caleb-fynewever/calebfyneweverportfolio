import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import GiftMatch, { makeDeck } from './GiftMatch';

beforeEach(() => {
  localStorage.clear();
  jest.spyOn(Math, 'random').mockReturnValue(0.999);
  jest.useFakeTimers();
});
afterEach(() => { jest.useRealTimers(); jest.restoreAllMocks(); });
const gift = (number) => screen.getByRole('button', { name: new RegExp(`^Gift ${number}(?:,|:)`) });

test('deck contains exactly six pairs with unique card identities', () => {
  const deck = makeDeck();
  expect(new Set(deck.map(card => card.id)).size).toBe(12);
  expect(new Set(deck.map(card => card.kind)).size).toBe(6);
  deck.forEach(card => expect(deck.filter(other => other.kind === card.kind)).toHaveLength(2));
});

test('mismatches lock the board, flip back, and reset safely', () => {
  render(<GiftMatch />);
  fireEvent.click(screen.getByRole('button', { name: 'Let’s play' }));
  fireEvent.click(gift(1)); fireEvent.click(gift(2)); fireEvent.click(gift(3));
  expect(gift(3)).toHaveAccessibleName('Gift 3, face down');
  expect(gift(1)).toHaveAccessibleName('Gift 1: gift');
  act(() => jest.advanceTimersByTime(900));
  expect(gift(1)).toHaveAccessibleName('Gift 1, face down');
  fireEvent.click(gift(1)); fireEvent.click(gift(2));
  fireEvent.click(screen.getByRole('button', { name: 'Start over' }));
  act(() => jest.advanceTimersByTime(900));
  expect(gift(1)).toHaveAccessibleName('Gift 1, face down');
  expect(screen.getByText('00')).toBeInTheDocument();
});

test('completes all pairs, saves best score, and allows replay', () => {
  render(<GiftMatch />);
  fireEvent.click(screen.getByRole('button', { name: 'Let’s play' }));
  for (let i = 1; i <= 6; i++) { fireEvent.click(gift(i)); fireEvent.click(gift(i + 6)); }
  expect(screen.getByRole('status')).toHaveTextContent('All wrapped up!');
  expect(localStorage.getItem('cf-gift-match-best')).toBe('6');
  fireEvent.click(screen.getByRole('button', { name: 'Play again' }));
  expect(gift(1)).toHaveAccessibleName('Gift 1, face down');
  expect(screen.getByText('00')).toBeInTheDocument();
  expect(localStorage.getItem('cf-gift-match-best')).toBe('6');
});
