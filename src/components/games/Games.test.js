import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import Games from '../../pages/Games';
import DailyGame from './DailyGame';
import PixelGame from './PixelGame';
import RidgeRun from './RidgeRun';
import { GAME_BY_ID } from './gameCatalog';
import { pixelPack } from './pixelPuzzles';
import {
  generateRidgeCourse,
  createInitialRunner,
  stepRidgeRun,
  formatCentis,
  TILE,
  PLAYER_W,
} from './engines/ridgeRunEngine';

test.each(['stamp-works','word-spool','parcel-scale'])('a complete daily %s run submits a timed result',id=>{
  const finish=jest.fn();
  const pack=pixelPack(20800);
  render(<PixelGame id={id} day={20800} onDraft={()=>{}} onFinish={finish}/>);
  const click=name=>fireEvent.click(screen.getByRole('button',{name}));
  if(id==='stamp-works'){
    pack.stamp.grid.forEach((row,r)=>row.forEach((p,c)=>{if(p==='1') click('row '+(r+1)+', column '+(c+1));}));
    click('print stamp');
  } else if(id==='word-spool'){
    for(const {word} of pack.spool){
      for(const pair of word.match(/../g)) fireEvent.click(screen.getAllByRole('button',{name:pair}).find(b=>b.getAttribute('aria-pressed')==='false'));
      click('check word');
    }
  } else {
    for(const {weights,target,count} of pack.orders){
      for(let mask=0;mask<1<<weights.length;mask++){
        const chosen=weights.filter((_,i)=>mask & (1<<i));
        if(chosen.length===count && chosen.reduce((a,b)=>a+b,0)===target){chosen.forEach(w=>click(w+' kg'));break;}
      }
      click('weigh parcels');
    }
  }
  expect(finish).toHaveBeenCalledTimes(1);
  expect(finish.mock.calls[0][0].primaryScore).toBeGreaterThanOrEqual(1);
});

test('Lantern Call plays each signal before accepting the return sequence', () => {
  jest.useFakeTimers();
  try {
    const finish = jest.fn();
    render(<PixelGame id="lantern-call" day={20800} onDraft={() => {}} onFinish={finish} />);
    for (const signal of pixelPack(20800).signals) {
      fireEvent.click(screen.getByRole('button', {name: 'watch signal'}));
      expect(screen.getByRole('button', {name: 'lantern 1'})).toBeDisabled();
      act(() => jest.runAllTimers());
      for (const pad of signal) {
        fireEvent.click(screen.getByRole('button', {name: 'lantern ' + (pad + 1)}));
      }
    }
    expect(finish).toHaveBeenCalledTimes(1);
  } finally {
    jest.useRealTimers();
  }
});

test('each game gets a distinct playable challenge across ten years of editions', () => {
  const first = Date.UTC(2026, 11, 11) / 86400000;
  const seen = Array.from({length:4}, () => new Set());
  for (let day = first; day < first + 3653; day++) {
    const {stamp, spool, signals, orders} = pixelPack(day);
    const signatures = [stamp.rows, spool.map(p => p.word), signals,
      orders.map(p => [...p.weights].sort((a,b) => a-b))];
    signatures.forEach((signature,i) => seen[i].add(JSON.stringify(signature)));
  }
  expect(seen.map(set => set.size)).toEqual([3653,3653,3653,3653]);
  expect(pixelPack(first)).toEqual(pixelPack(first));
});

test('Ridge Run generates consistent daily courses and physics handles jump, spring, crumble, and finish', () => {
  const first = Date.UTC(2026, 11, 11) / 86400000;
  const course = generateRidgeCourse(first);
  expect(course).toEqual(generateRidgeCourse(first));
  expect(course.checkpoints).toHaveLength(2);
  expect(course.finishX).toBeGreaterThan(1000);

  // Verify movement, jump, and finish detection.
  let runner = createInitialRunner(course);
  for (let i = 0; i < 20; i++) {
    runner = stepRidgeRun(
      runner,
      { left: false, right: true, jumpHeld: i === 0, jumpPressed: i === 0 },
      course,
      1 / 60,
    ).runner;
  }
  expect(runner.x).toBeGreaterThan(course.start.x);

  // Verify hazard fall respawns at active checkpoint and increments falls.
  const cp = course.checkpoints[0];
  runner = { ...runner, x: cp.x, y: cp.y };
  runner = stepRidgeRun(runner, { left: false, right: false, jumpHeld: false, jumpPressed: false }, course, 1 / 60).runner;
  expect(runner.respawnX).toBe(cp.x);

  runner = { ...runner, y: course.height + 20, crumbleTimers: { '13,20': { state: 'gone', timer: 1.2 } } };
  const fallRes = stepRidgeRun(runner, { left: false, right: false, jumpHeld: false, jumpPressed: false }, course, 1 / 60);
  expect(fallRes.runner.falls).toBe(1);
  expect(fallRes.runner.x).toBe(cp.x);
  expect(fallRes.runner.stunTimer).toBe(0);
  expect(fallRes.runner.crumbleTimers).toEqual({});

  // Verify forgiving wall-coyote kick works after briefly leaving a wall, and holding into wall climbs with tight hop.
  const wallCol = 6;
  const wallCourse = {
    ...course,
    cols: 14,
    width: 140,
    grid: Array.from({ length: 18 }, (_, r) => Array.from({ length: 14 }, (__, c) => (
      r >= 13 || (c === wallCol && r >= 8) ? '#' : '.'
    ))),
    checkpoints: [],
    finishX: 130,
  };
  let climber = {
    ...createInitialRunner(wallCourse),
    x: wallCol * TILE - PLAYER_W,
    y: 10 * TILE,
    grounded: false,
    vy: 20,
  };
  // Frame 1: in air touching wall right side; Frame 2: player steers away slightly then hits jump within wall coyote window.
  climber = stepRidgeRun(climber, { left: false, right: false, jumpHeld: false, jumpPressed: false }, wallCourse, 1 / 60).runner;
  expect(climber.wallCoyote).toBeGreaterThan(0);
  const kickRes = stepRidgeRun(climber, { left: true, right: false, jumpHeld: true, jumpPressed: true }, wallCourse, 1 / 60);
  expect(kickRes.events.some(e => e.type === 'walljump')).toBe(true);
  expect(kickRes.runner.vy).toBeLessThan(0);
  expect(kickRes.runner.vx).toBeLessThan(0);

  // Holding toward the wall performs a tighter ledge-climb arc than kicking away.
  const climbRes = stepRidgeRun(climber, { left: false, right: true, jumpHeld: true, jumpPressed: true }, wallCourse, 1 / 60);
  expect(climbRes.events.some(e => e.type === 'walljump')).toBe(true);
  expect(Math.abs(climbRes.runner.vx)).toBeLessThan(Math.abs(kickRes.runner.vx));

  // Crossing finishX triggers finish at any jump height.
  runner = { ...fallRes.runner, stunTimer: 0, x: course.finishX - 2, y: 4 * TILE };
  const finRes = stepRidgeRun(runner, { left: false, right: true, jumpHeld: false, jumpPressed: false }, course, 1 / 60);
  expect(finRes.runner.finished).toBe(true);
  expect(finRes.events.some(e => e.type === 'finish')).toBe(true);
  expect(formatCentis(1482)).toBe('0:14.82');

  // Verify starting attempt 1 in RidgeRun UI records activeRun in draft.
  const onDraft = jest.fn();
  render(<RidgeRun day={first} draft={null} onDraft={onDraft} onFinish={() => {}} />);
  expect(screen.getByText('attempt 1/3')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'start attempt 1 of 3' }));
  expect(onDraft).toHaveBeenCalledWith(expect.objectContaining({
    attempts: [],
    done: false,
    activeRun: expect.objectContaining({ falls: 0, startedAt: expect.any(Number) }),
  }));
});

test('Games catalog lists all 5 games including ridge run with 3 daily runs and enforces 3-attempt cap', () => {
  localStorage.clear();
  jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => null);

  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Games />
    </MemoryRouter>,
  );

  expect(screen.getAllByRole('button', { name: /^play · /i })).toHaveLength(5);
  expect(screen.getByText('3 daily runs')).toBeInTheDocument();

  // Persist a completed 3-attempt DailyGame draft and verify replay is locked out.
  const day = 20806;
  const userKey = `cf-arcade-v3-ridge-run-${day}`;
  localStorage.setItem(userKey, JSON.stringify({
    started: Date.now(),
    draft: { attempts: [1840, 1495, 1620], activeRun: null, done: true },
    best: {
      primaryScore: 1495,
      displayMetric: '0:14.95',
      secondaryMetric: '3/3 runs · 0 falls',
      elapsedSeconds: 15,
      title: 'ridge run complete',
      detail: 'fastest: 0:14.95 (run 1: 0:18.40 · run 2: 0:14.95 · run 3: 0:16.20)',
      share: '0:14.95 (run 1: 0:18.40 · run 2: 0:14.95 · run 3: 0:16.20)',
    },
    lastResult: {
      primaryScore: 1495,
      displayMetric: '0:14.95',
      secondaryMetric: '3/3 runs · 0 falls',
      elapsedSeconds: 15,
      title: 'ridge run complete',
      detail: 'fastest: 0:14.95 (run 1: 0:18.40 · run 2: 0:14.95 · run 3: 0:16.20)',
      share: '0:14.95 (run 1: 0:18.40 · run 2: 0:14.95 · run 3: 0:16.20)',
    },
    savedAt: Date.now(),
  }));

  render(<DailyGame game={GAME_BY_ID['ridge-run']} day={day} />);
  expect(screen.getByLabelText('Final time 0:14.95')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'play again' })).toBeNull();
  expect(screen.queryByRole('button', { name: /start attempt/i })).toBeNull();
  jest.restoreAllMocks();
});
