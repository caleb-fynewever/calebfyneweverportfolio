import { memo } from 'react';

const palette = {
  k: '#192840', w: '#fffbee', b: '#53618a', c: '#a0e5ec', d: '#1d655e', g: '#40ae73',
  l: '#a5df54', y: '#ffdc52', o: '#ff993e', r: '#ef5451', p: '#ff9aa9', m: '#ab4065',
  a: '#b092ed', v: '#604592', t: '#ad6148', h: '#ffd397',
};

function Sprite({ rows, x, y, scale = 1 }) {
  const paths = {};
  rows.forEach((row, j) => [...row].forEach((pixel, i) => {
    if (palette[pixel]) paths[pixel] = (paths[pixel] || '') + 'M' + i + ' ' + j + 'h1v1h-1z';
  }));
  return <g transform={'translate(' + x + ' ' + y + ') scale(' + scale + ')'}>
    {Object.entries(paths).map(([pixel, path]) => <path key={pixel} fill={palette[pixel]} d={path} />)}
  </g>;
}

const bird = [
  '......kkkkkk.........','.....kbbbbbbkk.......','....kbbkkkkkkk......',
  '...kbbkwwwwwwkkkkk...','...kbkwwwwwwkyyyyykk.','...kkwwwkkwwkyyyoorok',
  '...kkwwwkkwwkooooorrk','...kkwwwwwwwkrrrrrkkk','...kkwwwwwyykkkkkk..k',
  '...kkkwwyyyyk........','..kbbbkkyyyyk........','..kbbbbbkyyyk........',
  '.kbbvvbkkook.........','.kvvvvkkook..........','kbbkkkrrkk...........',
  'kkk.kkkkk............','kk...ko.ok...........','....koookok..........',
];
const spool = [
  '...kkkkkkkkkkk...','..khhhhhhhhhhtk..','..ktttttttttttk..','...kkkkkkkkkkk...',
  '....kmppppprk....','....kppwwwpmk....','....kmrrrrrmk....','....kpppwwwpk....',
  '....kmmrrrppk....','....kppwwpprk....','....kmppprrmk....','....kpppwwppk....',
  '....kmrrrppmk....','....kpppprrmk....','...kkkkkkkkkkk...','..khhhhhhhhhhtk..',
  '..ktttttttttttk..','...kkkkkkkkkkk...',
];
const stamp = [
  '.kkk.kkk.kkk.kkk.kkk.','kwwwkwwwkwwwkwwwkwwwk','kwwwwwwwwwwwwwwwwwwwk',
  'kwwdddddddddddddddwwk','.kwdgggggggggggggdwk.','kwwdggwwwwgwwwwggdwwk',
  'kwwdgwrrrrwrrrrwgdwwk','kwwdgwrprrrrrrrwgdwwk','.kwdgwrprrrrrrmwgdwk.',
  'kwwdgwrrrrrrrmmwgdwwk','kwwdggwrrrrrmmwggdwwk','kwwdgggwrrrmmwgggdwwk',
  '.kwdggggwrmmwggggdwk.','kwwdgggggwmwgggggdwwk','kwwdggggggwggggggdwwk',
  'kwwdddddddddddddddwwk','.kwwwwwwwwwwwwwwwwwk.','kwwwkwwwkwwwkwwwkwwwk',
  '.kkk.kkk.kkk.kkk.kkk.',
];
const fir = ['...d...','...l...','..lgg..','..ggd..','.lggdd.','..ggd..','.gggdd.','lgdgddd','..ddd..','...t...'];
const glint = ['..w..','..w..','wwwww','..w..','..w..'];
const leaf = ['llggg......','.lggggg....','..lgggggg..','...lgggggg.','.....gdggg.','......gdggg','.......gdgg','........gdg','.........gd'];

function Hills({ colors }) {
  return <>
    <path fill={colors[0]} d="M0 26h8v-4h9v-3h8v4h6v5h9v5h7v4h52v-6h11v-6h7v-4h7v-4h10v4h7v3h6v30H0Z" />
    <path fill={colors[1]} d="M0 28h10v4h6v4h12v4h14v4h21v4h19v-5h18v-5h13v-5h13v-5h18v28H0Z" />
    <path fill={colors[2]} d="M0 40h10v3h13v3h16v3h11v2h40v-2h16v-4h19v-4h19v14H0Z" />
  </>;
}

function Scene({ id }) {
  switch (id) {
    case 'rare-bird':
      return <>
        <rect width="144" height="54" fill="#ffbd64" />
        <path fill="#ffde79" d="M0 17h144v37H0Z" />
        <path fill="#fff2b2" d="M79 6h16v3h5v5h4v15h-4v5H78V6Z" />
        <Hills colors={['#aac856', '#50ac74', '#197763']} />
        <path fill="#213e43" d="M0 34h26v3h20v4h44v-3h19v-4h9v-3h8v5h-6v3h-9v4H93v3H45v-3H21v-3H0Z" />
        <path fill="#875140" d="M0 34h26v3h20v4h44v-3h19v2H91v3H45v-4H24v-3H0Z" />
        <Sprite rows={bird} x={51} y={6} scale={2} />
        {[0, 1].map(i => <g key={i} transform={i ? 'translate(144) scale(-1 1)' : undefined}>
          <Sprite rows={leaf} x={-3} y={18} scale={2} />
          <Sprite rows={leaf} x={9} y={34} scale={2} />
          <Sprite rows={leaf} x={28} y={45} />
          <path fill="#195955" d="M0 0h28v2H17v3H9v6H5v5H0ZM0 39h8v5h9v5h11v5H0Z" />
        </g>)}
      </>;
    case 'ridge-run':
      return <>
        <rect width="144" height="54" fill="#fc997b" />
        <path fill="#ffcb8e" d="M0 19h144v35H0Z" />
        <path fill="#fff2b2" d="M35 7h12v2h4v4h2v12H29V13h2V9h4Z" />
        <Hills colors={['#cf7883', '#825a82', '#4d496e']} />
        <path fill="#404673" d="M24 54v-6h9v-6h8v-5h9v-5h6v-5h6v-4h5v-4h10v5h5v5h6v5h6v5h8v7h9v8Z" />
        <path fill="#777bb1" d="M26 54v-6h8v-6h8v-5h8v-5h6v-5h6v-4h6v-4h6v11h-5v6h-5v5h-6v6h-7v7Z" />
        <path fill="#fffdfa" d="M51 34v-3h5v-5h6v-4h5v-4h10v5h5v5h6v5h-6v-3h-5v6h-4v-6h-5v-3h-3v4h-7v3Z" />
        <path fill="#25354d" d="M71 3h2v16h-2Z" /><path fill="#d53342" d="M73 4h17v2h-3v2h-3v1h3v2h3v2H73Z" />
        {[0, 12, 24, 36, 96, 108, 120, 132].map((x, i) => <Sprite key={x} x={x} y={i === 0 || i === 7 ? 26 : i === 1 || i === 6 ? 33 : 41} scale={i < 2 || i > 5 ? 3 : 2} rows={fir} />)}
      </>;
    case 'word-spool':
      return <>
        <rect width="144" height="54" fill="#c69ad9" />
        <path fill="#e6b5dc" d="M0 0h144v7H0ZM0 14h144v7H0ZM0 28h144v7H0ZM0 42h144v7H0Z" />
        {Array.from({length: 11}, (_, i) => <rect key={i} x={14 * i} width="7" height="54" fill="#ffe4db" opacity=".38" />)}
        <path d="M0 35H14V31H22V35H29V42H38V45H46V38H52V30H61 M80 29H91V34H97V39H106V36H111V29H117V24H125V28H132V34H144" stroke="#b83663" strokeWidth="2" fill="none" />
        <g transform="rotate(12 72 27)"><Sprite rows={spool} x={55} y={9} scale={2} /></g>
        <g transform="rotate(32 103 27)"><path fill="#37426a" d="M101 9h5v8h-1v21h-1v6h-1v-6h-1V17h-1Z" /><path fill="#fff" d="M103 11h1v5h-1ZM103 18h1v19h-1Z" /></g>
      </>;
    default:
      return <>
        <rect width="144" height="54" fill="#93ccb9" />
        <path fill="#bde3c9" d="M0 46h12v-6h14v-6h10v-6h10v-5h14v-6h14v-5h14V6h13V0h43v54H0Z" />
        {[0, 1, 2].map(i => <path key={i} d={'M0 ' + (21 + i * 6) + 'h10v-2h12v2h10v2h13v-2h61v2h12v-2h10v-2h10v2h10'} fill="none" stroke="#518f81" strokeWidth="2" />)}
        <g transform="rotate(-11 72 27)"><Sprite rows={stamp} x={51} y={8} scale={2} /></g>
        <g stroke="#28635f" strokeWidth="1.6" fill="none" opacity=".8">
          <circle cx="96" cy="33" r="13" /><circle cx="96" cy="33" r="10" />
          <path d="M88 30h16M88 34h16M92 38h8" />
        </g>
      </>;
  }
}

export default memo(function GameCover({ id, crop = false }) {
  return (
    <svg className="preview-art" aria-hidden="true" viewBox="0 0 144 54" shapeRendering="crispEdges" preserveAspectRatio={crop ? "xMidYMid slice" : undefined}>
      <Scene id={id} />
      <g className="pixel-spark"><Sprite rows={glint} x={33} y={9} /><Sprite rows={glint} x={110} y={31} /></g>
      <g className="pixel-spark late"><Sprite rows={glint} x={103} y={11} /><Sprite rows={glint} x={39} y={27} /></g>
    </svg>
  );
});
