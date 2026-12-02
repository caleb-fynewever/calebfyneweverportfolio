import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import Games from '../../pages/Games';
import WordFlurry from './WordFlurry';
import LightsOut, { toggleLights, solveLights, newLights } from './LightsOut';
import SnowThree, { computerMove, winner } from './SnowThree';

beforeEach(() => { jest.spyOn(window, 'scrollTo').mockImplementation(() => {}); });
afterEach(() => jest.restoreAllMocks());

test('catalog hides boards until Play and restores focus on return', () => {
  render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><Games /></MemoryRouter>);
  expect(screen.getAllByRole('button', { name: /^Play / })).toHaveLength(4);
  expect(screen.queryByRole('button', { name: /Gift 1,/ })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Play Gift Match' }));
  expect(screen.getByRole('button', { name: 'Gift 1, face down' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Let’s play' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'All games' }));
  expect(screen.getByRole('button', { name: 'Play Gift Match' })).toHaveFocus();
  expect(screen.queryByRole('button', { name: /Gift 1,/ })).not.toBeInTheDocument();
});

test('word game rejects wrong answers, accepts trimmed lowercase and advances', () => {
  render(<WordFlurry />);
  fireEvent.change(screen.getByLabelText('Your word'), { target: { value: 'wrong' } });
  fireEvent.click(screen.getByRole('button', { name: 'Check word' }));
  expect(screen.getByRole('status')).toHaveTextContent('Not quite');
  fireEvent.change(screen.getByLabelText('Your word'), { target: { value: ' winter ' } });
  fireEvent.click(screen.getByRole('button', { name: 'Check word' }));
  expect(screen.getByRole('status')).toHaveTextContent('That’s it');
  fireEvent.click(screen.getByRole('button', { name: 'Next word' }));
  expect(screen.getByLabelText('Your word')).toHaveValue('');
  expect(screen.getByText('WORD GAME · 2 OF 6')).toBeInTheDocument();
});

test('every lights board has a valid solution and new puzzles need at most three moves', () => {
  expect(toggleLights(Array(9).fill(false), 0)).toEqual([true,true,false,true,false,false,false,false,false]);
  for (let mask = 0; mask < 512; mask++) {
    const board = Array.from({ length: 9 }, (_, i) => Boolean(mask & (1 << i)));
    const solution = solveLights(board);
    expect(solution).not.toBeNull();
    expect(solution.reduce(toggleLights, board)).toEqual(Array(9).fill(false));
  }
  for (let i = 0; i < 100; i++) {
    const solution = solveLights(newLights());
    expect(solution.length).toBeGreaterThan(0);
    expect(solution.length).toBeLessThanOrEqual(3);
  }
});

test('lights hints lead to a win and new puzzle resets the game', () => {
  render(<LightsOut />);
  for (let i = 0; i < 3; i++) {
    fireEvent.click(screen.getByRole('button', { name: 'Show next move' }));
    const number = screen.getByRole('status').textContent.match(/Try light (\d+)/)[1];
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Light ${number}:`) }));
    if (screen.getByRole('status').textContent.includes('Solved')) break;
  }
  expect(screen.getByRole('status')).toHaveTextContent('Solved');
  expect(screen.queryByRole('button', { name: 'Show next move' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'New puzzle' }));
  expect(screen.getByRole('status')).toHaveTextContent('0 moves');
});

test('computer randomly chooses among empty squares, including nonstrategic moves', () => {
  const random = jest.spyOn(Math, 'random');
  const board = ['O','O',null,'X','X',null,null,null,null];
  random.mockReturnValue(0);
  expect(computerMove(board)).toBe(2);
  random.mockReturnValue(.999);
  expect(computerMove(board)).toBe(8);
  expect(winner(['X','O','X','X','O','O','O','X','X'])).toBe('draw');
  render(<SnowThree />);
  fireEvent.click(screen.getByRole('button', { name: 'Square 1: empty' }));
  expect(screen.getByRole('button', { name: 'Square 9: ornament' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'New round' }));
  expect(screen.getAllByRole('button', { name: /empty/ })).toHaveLength(9);
});
