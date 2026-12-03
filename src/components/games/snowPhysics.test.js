import { advanceFlake, settle, snowShelf } from './snowPhysics';

const falling = x => ({ x, y: 0, vx: 0, vy: 20, speed: 30 });
const mass = shelf => shelf.depth.reduce((sum, height) => sum + height, 0);

test('falling snow piles on a card, and flakes beyond its edge reach the ground', () => {
  const roof = snowShelf(10, 24, 20);
  const floor = snowShelf(0, 60, 64, true);
  for (const x of [18, 40]) {
    const p = falling(x);
    let alive = true;
    for (let frame = 0; frame < 300 && alive; frame++) alive = advanceFlake(p, 1 / 60, 0, [roof, floor]);
    expect(alive).toBe(false);
  }
  expect(mass(roof)).toBe(1);
  expect(mass(floor)).toBe(1);
});

test('a growing pile sheds snow to adjacent bins', () => {
  const roof = snowShelf(0, 20, 40);
  for (let i = 0; i < 15; i++) settle(roof, 6);
  expect(mass(roof)).toBe(15);
  expect(roof.depth[5]).toBeGreaterThan(0);
  expect(roof.depth[7]).toBeGreaterThan(0);
});
