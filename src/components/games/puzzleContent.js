import { shuffle, randomFor } from './dailyPuzzles';

const words = [
  ['CAT','Pet that meows'], ['DOG','Pet that barks'], ['SUN','Star that lights our days'],
  ['MOON','Earth’s companion in the night sky'], ['BREAD','What you slice for a sandwich'],
  ['MILK','White drink from a cow'], ['EGG','What a hen lays'], ['FISH','Animal with fins and gills'],
  ['SHOE','You tie its laces before a run'], ['BOOK','You turn its pages to read'],
  ['TREE','It has a trunk, branches, and leaves'], ['RAIN','Water falling from clouds'],
  ['CAKE','Birthday dessert with candles'], ['BOAT','Small vessel you can row'],
  ['BELL','It rings when you shake it'], ['KEY','Small metal object that unlocks a door'],
  ['BIRD','Animal with feathers and a beak'], ['APPLE','Fruit in the saying “an ___ a day”'],
  ['FORK','Utensil with prongs'], ['SPOON','Utensil for eating soup'],
  ['SOAP','You wash your hands with it'], ['CLOCK','It has hands that tell time'],
  ['HAT','A cap is one kind of this'], ['KITE','Toy flown on a string in the wind'],
  ['BEE','Insect that makes honey'], ['LAMP','Light on a bedside table'],
  ['CUP','Small drinking vessel with a handle'], ['MAP','Drawing that shows roads and places'],
  ['NEST','A bird builds one for its eggs'], ['ICE','Frozen water'],
  ['PEN','Writing tool filled with ink'], ['JAM','Sweet fruit spread for toast'],
];
const messages = [
  ['PARK','A place to play outside'], ['TOAST','A breakfast food'], ['CLOUD','Something overhead'],
  ['BEACH','A place by the sea'], ['MUSIC','Something you listen to'], ['BRUSH','A tool for painting'],
  ['LUNCH','A midday meal'], ['SMILE','A happy expression'], ['CABIN','A place to stay in the woods'],
  ['SKATE','Move across the ice'], ['PLANT','Something you water'], ['SHEEP','A farm animal'],
  ['SHELL','A seaside souvenir'], ['TRAIN','A way to travel'], ['JUICE','Something to drink'],
  ['SLEEP','What you do at bedtime'], ['NIGHT','When the stars come out'], ['DANCE','Move to the beat'],
];
export function dispatchPuzzle(day) {
  const [answer, theme] = messages[day % messages.length];
  const used = new Set();
  const random = randomFor(day * 937);
  const clues = [...answer].map(letter => {
    const options = shuffle(words.filter(([word]) => word.includes(letter)), random);
    const [word, clue] = options.find(([word]) => !used.has(word)) ?? options[0];
    used.add(word);
    return [word, word.indexOf(letter), clue];
  });
  return { theme, answer, clues };
}

// Prices are printed on the cards. A budget is the exact amount to spend.
const stalls = [
  ['Book fair', ['Fiction', 'Illustrated'], [
    ['Pocket atlas', 3, [0, 1]], ['Space novella', 4, [1, 0]], ['Graphic mystery', 7, [1, 1]],
    ['Field guide', 5, [0, 1]], ['Essay collection', 6, [0, 0]], ['Comic strip annual', 8, [1, 1]],
    ['Radio play script', 2, [1, 0]], ['Word finder', 1, [0, 0]],
  ]],
  ['Lunch counter', ['Spicy', 'Meat-free'], [
    ['Chili crisp noodles', 8, [1, 1]], ['Plain chicken wrap', 5, [0, 0]], ['Bean tacos', 7, [1, 1]],
    ['Tomato soup', 4, [0, 1]], ['Hot wings', 6, [1, 0]], ['Garden salad', 3, [0, 1]],
    ['Jerk chicken', 9, [1, 0]], ['Turkey sandwich', 2, [0, 0]],
  ]],
  ['Record shop', ['Live', 'Instrumental'], [
    ['String quartet in concert', 8, [1, 1]], ['Studio pop EP', 5, [0, 0]], ['Piano études', 7, [0, 1]],
    ['Unplugged folk vocals', 4, [1, 0]], ['Wordless synth album', 6, [0, 1]], ['Choir recital', 3, [1, 0]],
    ['Solo drum concert', 9, [1, 1]], ['Studio soul single', 2, [0, 0]],
  ]],
  ['Museum program', ['Outdoors', 'Hands-on'], [
    ['Courtyard clay workshop', 8, [1, 1]], ['Portrait hall lecture', 5, [0, 0]], ['Indoor printmaking', 7, [0, 1]],
    ['Garden curator talk', 4, [1, 0]], ['Studio sketch session', 6, [0, 1]], ['Sculpture walk', 3, [1, 0]],
    ['Plein-air painting class', 9, [1, 1]], ['Film screening', 2, [0, 0]],
  ]],
  ['Film club', ['Animated', 'Short'], [
    ['Five-minute clay film', 8, [1, 1]], ['Live-action feature', 5, [0, 0]], ['Feature-length cartoon', 7, [1, 0]],
    ['Ten-minute documentary', 4, [0, 1]], ['Animated feature musical', 6, [1, 0]], ['Silent live-action short', 3, [0, 1]],
    ['Stop-motion short', 9, [1, 1]], ['Feature-length concert film', 2, [0, 0]],
  ]],
  ['Plant sale', ['Edible', 'Flowering'], [
    ['Flowering thyme', 8, [1, 1]], ['Boston fern', 5, [0, 0]], ['Flowering strawberry', 7, [1, 1]],
    ['Oakleaf lettuce', 4, [1, 0]], ['Potted daffodil in bloom', 6, [0, 1]], ['Baby spinach', 3, [1, 0]],
    ['Blooming tulip', 9, [0, 1]], ['Ornamental moss', 2, [0, 0]],
  ]],
];

export function stallTotals(items) {
  return items.reduce(([price, a, b], item) => [price + item[1], a + item[2][0], b + item[2][1]], [0, 0, 0]);
}

function marketRound(day, round) {
  const random = randomFor((day * 31 + round) ^ 0x6d912b);
  const [title, tags, stock] = stalls[(((day + round) % stalls.length) + stalls.length) % stalls.length];
  const items = shuffle(stock, random).map(([name, , traits], i) => [name, i + 2, traits]);
  const baskets = new Map();
  items.forEach((a, i) => items.slice(i + 1).forEach((b, j) => items.slice(i + j + 2).forEach(c => {
    const basket = [a, b, c];
    const key = stallTotals(basket).join(',');
    baskets.set(key, [...(baskets.get(key) ?? []), basket]);
  })));
  const unique = [...baskets.values()].filter(baskets => baskets.length === 1);
  const balanced = unique.filter(([basket]) => stallTotals(basket).slice(1).every(count => count > 0 && count < 3));
  // The three cheapest items are always a unique fallback.
  const [solution] = shuffle(balanced.length ? balanced : unique, random)[0];
  return { title, tags, items: shuffle([...solution, ...shuffle(items.filter(item => !solution.includes(item)), random).slice(0, round + 2)], random), target: stallTotals(solution), solution };
}

export function marketPuzzle(day) {
  return [0, 1, 2].map(round => marketRound(day, round));
}
