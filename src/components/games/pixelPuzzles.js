import { randomFor, shuffle } from './dailyPuzzles';

const stamps = [
  ['Acorn', '00100', '01110', '11111', '01110', '00100'],
  ['Heart', '01010', '11111', '11111', '01110', '00100'],
  ['Cup', '00000', '11110', '10111', '10101', '11111'],
  ['Pine', '00100', '01110', '00100', '01110', '11111'],
  ['Key', '01100', '10010', '01100', '00110', '00111'],
  ['Arrow', '00100', '00010', '11111', '00010', '00100'],
  ['Boat', '00100', '01100', '11100', '11111', '01110'],
];
export function inkRuns(line) {
  return (line.join('').match(/1+/g) || []).map(run => run.length).join(' ') || '0';
}
function legacyStamp(day) {
  const [name, ...rows] = stamps[day % stamps.length];
  const grid = rows.map(row => [...row]);
  if (Math.floor(day / stamps.length) % 2) grid.forEach(row => row.reverse());
  return { name, grid, rows: grid.map(inkRuns), columns: grid[0].map((_, i) => inkRuns(grid.map(row => row[i]))) };
}
const words = [
  ['BUTTON', 'Fastener on a shirt'], ['POCKET', 'Where you might keep loose change'], ['RABBIT', 'Long-eared hopper'], ['BASKET', 'What you carry at a picnic'], ['PLANET', 'World orbiting a star'], ['BRIDGE', 'Way across a river'], ['CANDLE', 'Wax light with a wick'], ['CAMERA', 'Device with a shutter'], ['PEPPER', 'Salt’s table companion'], ['PENCIL', 'Writing tool with a graphite core'], ['MARKET', 'Place with stalls and vendors'], ['CASTLE', 'Fort with towers'], ['ROCKET', 'Vehicle launched into space'], ['CARROT', 'Orange root vegetable'], ['GARDEN', 'Place for growing flowers'], ['JACKET', 'Short coat'], ['KETTLE', 'What whistles on the stove'], ['TICKET', 'Pass for a train ride'],
];
function legacyPack(day) {
  const rng = randomFor(Math.imul(day, 2654435761));
  const spool = shuffle(words, rng).slice(0, 3).map(([word, clue]) => {
    const pairs = word.match(/../g);
    const extras = shuffle(['AL', 'OP', 'ST', 'IV', 'OR', 'UN', 'ME'].filter(pair => !pairs.includes(pair)), rng);
    return { word, clue, parts: shuffle([...pairs, ...extras.slice(0, 2)], rng) };
  });
  const signals = [3, 4, 5].map(n => Array.from({ length: n }, () => Math.floor(rng() * 4)));
  const orders = [2, 3, 3].map((count, i) => {
    const weights = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], rng).slice(0, 5 + i);
    const target = shuffle(weights, rng).slice(0, count).reduce((a, b) => a + b, 0);
    return { weights, target, count };
  });
  return { spool, signals, orders, stamp: legacyStamp(day) };
}

// Published dates keep their original puzzles, drafts and leaderboard times.
const firstEdition = Date.UTC(2026, 11, 11) / 86400000;

// A mixed-radix index chooses a different combination for every edition.
// The multiplier must be coprime to the product of the radices.
function digits(index, bases, stride, offset) {
  let value = index * stride + offset;
  return bases.map(base => {
    const digit = value % base;
    value = Math.floor(value / base);
    return digit;
  });
}

// Each pattern has a distinct ink-run clue, so different editions also
// differ in the clues a player sees, even when ink groups shift horizontally.
const patterns = ['10000', '11000', '11100', '11110', '11111', '10100', '10110',
  '10111', '11010', '11011', '11101', '10101', '00000'];

export function stampPuzzle(day) {
  if (day < firstEdition) return legacyStamp(day);
  const index = day - firstEdition;
  const rng = randomFor(day);
  const grid = digits(index, Array(5).fill(patterns.length), 135977, 83403)
    .map(i => {
      const ink = patterns[i].replace(/0+$/, '');
      const start = Math.floor(rng() * (6 - ink.length));
      return [...('0'.repeat(start) + ink).padEnd(5, '0')];
    });
  return {
    name: 'edition ' + (index + 1), grid, rows: grid.map(inkRuns),
    columns: grid[0].map((_, i) => inkRuns(grid.map(row => row[i])))
  };
}

function weightSets(size) {
  const sets = [];
  function collect(prefix, start) {
    if (prefix.length === size) { sets.push(prefix); return; }
    for (let n = start; n <= 12 - (size - prefix.length) + 1; n++) collect([...prefix, n], n + 1);
  }
  collect([], 1);
  return sets;
}
const parcels = [5, 6, 7].map(weightSets);
const dailyWords = [...words,
['ANCHOR', 'What keeps a boat from drifting'], ['BAMBOO', 'Tall grass eaten by pandas'],
['BEACON', 'Light that guides ships'], ['BOTTLE', 'Container with a neck'],
['BUCKET', 'Pail with a handle'], ['CANVAS', 'Fabric stretched for a painting'],
['CHERRY', 'Small stone fruit with a stem'], ['CHISEL', 'Tool used to carve stone'],
['COBWEB', 'Dusty spider creation'],
['DOMINO', 'Tile marked with two sets of dots'], ['DONKEY', 'Animal that brays'],
['DRAGON', 'Mythical fire breather'], ['FALCON', 'Bird trained for hunting'],
['FIDDLE', 'Violin in a folk band'], ['FOSSIL', 'Trace of ancient life in rock'],
['FUNGUS', 'A mushroom is one'], ['GOBLET', 'Drinking cup with a stem'],
['HAMMER', 'Tool with a claw for pulling nails'], ['HELMET', 'Cyclist’s headgear'],
['JIGSAW', 'Puzzle with interlocking pieces'], ['KERNEL', 'One grain on a corn cob'],
['LADDER', 'Frame with rungs'], ['LOCKET', 'Pendant that opens'],
['MAGNET', 'What holds a note to the fridge'], ['MARBLE', 'Small glass playing ball'],
['MIRROR', 'Glass that returns your gaze'], ['MITTEN', 'Glove with one shared finger pocket'],
['NEEDLE', 'Sewing tool with an eye'], ['NUGGET', 'Small lump of gold'],
['OYSTER', 'Shellfish that can produce a pearl'], ['PADDLE', 'What propels a canoe'],
['PIGEON', 'Bird once used to carry messages'], ['PIRATE', 'Robber on the high seas'],
['QUARTZ', 'Crystal found in many watches'], ['RADISH', 'Peppery salad root'],
['RIBBON', 'Strip tied around a present'], ['SADDLE', 'Seat on horseback'],
['SHOVEL', 'Tool for digging a hole'], ['SPONGE', 'Porous tool for washing dishes'],
['TEAPOT', 'Steeping vessel with a spout'], ['TUNNEL', 'Passage through a mountain'],
['WALNUT', 'Nut with a wrinkled kernel'], ['ZIPPER', 'Fastener with interlocking teeth'],
];
const extras = ['AL', 'OP', 'ST', 'IV', 'OR', 'UN', 'ME', 'AY', 'OX', 'UP', 'IT', 'GO'];

export function pixelPack(day) {
  if (day < firstEdition) return legacyPack(day);
  const index = day - firstEdition;
  const rng = randomFor(day);
  const pool = [...dailyWords];
  const wordDigits = digits(index, [pool.length, pool.length - 1, pool.length - 2, 9, 9, 9], 104729, 13703);
  const spool = wordDigits.slice(0, 3).map((choice, i) => {
    const [word, clue] = pool.splice(choice, 1)[0];
    const pairs = word.match(/../g);
    const options = extras.filter(pair => !pairs.includes(pair));
    const decoy = options[wordDigits[i + 3]];
    return { word, clue, parts: shuffle([...pairs, decoy, options[options.length - 1]], rng) };
  });
  const flashes = digits(index, Array(12).fill(4), 6480559, 5348721);
  const signals = [flashes.slice(0, 3), flashes.slice(3, 7), flashes.slice(7)];
  const orders = digits(index, parcels.map(sets => sets.length), 104729, 74321).map((choice, i) => {
    const weights = shuffle(parcels[i][choice], rng);
    const count = i ? 3 : 2;
    const target = shuffle(weights, rng).slice(0, count).reduce((sum, n) => sum + n, 0);
    return { weights, count, target };
  });
  return { stamp: stampPuzzle(day), spool, signals, orders };
}
