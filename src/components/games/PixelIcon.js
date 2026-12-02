const patterns = {
  gift: ['..yyyy..','..y..y..','rrrrrrrr','rrryyrrr','..ryyr..','..ryyr..','..rrrr..'],
  tree: ['...g....','..ggg...','.ggogg..','..ggg...','.goggg..','gggggog.','...bb...'],
  star: ['...y....','...y....','.yyyyy..','..yyy...','.yy.yy..','.y...y..','........'],
  mitten: ['..rrrr..','..rrrr..','..rrrr.r','..rrrrrr','..rrrrrr','..rrrr..','..wwww..'],
  mug: ['..w.w...','...w....','.rrrrrr.','.rwwr.r.','.rwwrrr.','.rrrr...','........'],
  snowman: ['..bbbb..','...bb...','..wwww..','..wkow..','.wwwww..','.wwkww..','..www...'],
};
const colors = { y: '#eabf55', r: '#b84b51', g: '#367568', o: '#d68745', b: '#493d36', w: '#f5ecd7', k: '#273f3b' };
export default function PixelIcon({ kind = 'gift', className = '' }) {
  return <svg className={`pixel-icon ${className}`} viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">{patterns[kind].flatMap((row, y) => [...row].map((color, x) => color === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={colors[color]} />))}</svg>;
}
