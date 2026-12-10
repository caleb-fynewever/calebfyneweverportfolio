import { randomFor, shuffle } from './dailyPuzzles';

const stamps = [
  ['Acorn','00100','01110','11111','01110','00100'],
  ['Heart','01010','11111','11111','01110','00100'],
  ['Cup','00000','11110','10111','10101','11111'],
  ['Pine','00100','01110','00100','01110','11111'],
  ['Key','01100','10010','01100','00110','00111'],
  ['Arrow','00100','00010','11111','00010','00100'],
  ['Boat','00100','01100','11100','11111','01110'],
];
export function inkRuns(line) {
  return (line.join('').match(/1+/g) || []).map(run => run.length).join(' ') || '0';
}
export function stampPuzzle(day) {
  const [name,...rows] = stamps[day % stamps.length];
  const grid = rows.map(row => [...row]);
  if (Math.floor(day / stamps.length) % 2) grid.forEach(row => row.reverse());
  return {name, grid, rows:grid.map(inkRuns), columns:grid[0].map((_,i)=>inkRuns(grid.map(row=>row[i])))};
}
const words = [
  ['BUTTON','Fastener on a shirt'],['POCKET','Where you might keep loose change'],['RABBIT','Long-eared hopper'],['BASKET','What you carry at a picnic'],['PLANET','World orbiting a star'],['BRIDGE','Way across a river'],['CANDLE','Wax light with a wick'],['CAMERA','Device with a shutter'],['PEPPER','Salt’s table companion'],['PENCIL','Writing tool with a graphite core'],['MARKET','Place with stalls and vendors'],['CASTLE','Fort with towers'],['ROCKET','Vehicle launched into space'],['CARROT','Orange root vegetable'],['GARDEN','Place for growing flowers'],['JACKET','Short coat'],['KETTLE','What whistles on the stove'],['TICKET','Pass for a train ride'],
];
export function pixelPack(day) {
  const rng = randomFor(Math.imul(day, 2654435761));
  const spool = shuffle(words,rng).slice(0,3).map(([word,clue]) => {
    const pairs = word.match(/../g);
    const extras = shuffle(['AL','OP','ST','IV','OR','UN','ME'].filter(pair=>!pairs.includes(pair)),rng);
    return {word,clue,parts:shuffle([...pairs,...extras.slice(0,2)],rng)};
  });
  const signals = [3,4,5].map(n => Array.from({length:n},()=>Math.floor(rng()*4)));
  const orders = [2,3,3].map((count,i) => {
    const weights = shuffle([1,2,3,4,5,6,7,8,9,10,11,12],rng).slice(0,5+i);
    const target = shuffle(weights,rng).slice(0,count).reduce((a,b)=>a+b,0);
    return {weights,target,count};
  });
  return {spool,signals,orders,stamp:stampPuzzle(day)};
}
