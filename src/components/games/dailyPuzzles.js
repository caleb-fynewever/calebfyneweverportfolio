export const dayNumber = (date = new Date()) => Math.floor(date.getTime() / 86400000);
export const dateLabel = day => new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', timeZone: 'UTC'
}).format(day * 86400000);

export function randomFor(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function shuffle(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function trailPuzzle(day) {
  const random = randomFor(day ^ 0x3812);
  const links = Array.from({ length: 25 }, () => []);
  const visited = new Set([0]);
  let route = [];
  function carve(cell, path) {
    if (path.length > route.length) route = path;
    const neighbors = [cell - 5, cell + 5];
    if (cell % 5 > 0) neighbors.push(cell - 1);
    if (cell % 5 < 4) neighbors.push(cell + 1);
    for (const next of shuffle(neighbors, random)) {
      if (next < 0 || next >= 25 || visited.has(next)) continue;
      visited.add(next);
      links[cell].push(next);
      links[next].push(cell);
      carve(next, [...path, next]);
    }
  }
  carve(0, [0]);
  return { links, route, stops: [1,2,3].map(n => route[Math.floor(n * (route.length - 1) / 3)]) };
}
const rows = [0, 1, 2, 3];
const cells = Array.from({ length: 16 }, (_, i) => i);
function permutations(remaining) {
  if (!remaining.length) return [[]];
  return remaining.flatMap((column, i) => permutations(remaining.filter((_, j) => i !== j)).map(tail => [column, ...tail]));
}
const candidates = permutations(rows);
export function signalAt(cell, columns) {
  const row = Math.floor(cell / 4);
  const column = cell % 4;
  return Math.min(...columns.flatMap((beacon, r) => beacon == null ? [] : [Math.abs(r - row) + Math.abs(column - beacon)]));
}

export function beaconPuzzle(day) {
  const random = randomFor(day ^ 0x8d0132);
  const solution = shuffle(rows, random);
  const order = shuffle(cells.filter(cell => signalAt(cell, solution) !== 0), random);
  let possibilities = candidates;
  const clues = {};
  for (const cell of order) {
    const distance = signalAt(cell, solution);
    const narrowed = possibilities.filter(columns => signalAt(cell, columns) === distance);
    if (narrowed.length === possibilities.length) continue;
    clues[cell] = distance;
    possibilities = narrowed;
    if (possibilities.length === 1) break;
  }
  return { clues, solution };
}
