import { useEffect, useRef } from 'react';
import { advanceFlake, snowShelf } from './snowPhysics';

const spriteColors = { x: '#233b4a', r: '#c35442', y: '#edb653', w: '#f5fcff', i: '#9bc4d0', g: '#42726a', d: '#284e4b', b: '#86604a' };
const plow = ['...y...........', '..xxxx.........', '..xiix.........', '.rxiixrrr....y.', '.rrrrrrrrr..yy.', 'xxxxxxxxxxxxxy.', '.xx...xx....yyy', '.xx...xx.......'];
const fir = ['....w....','...wiw...','...gig...','..wgigw..','..ggigg..','.wggiggw.','.dggiggd.','wdddggddw','....b....','....b....'];
const cabin = ['.......bb......','....ww.bb......','...wiiwwb......','..wiirriww.....','.wiirrrriww....','xxxrrrrrrxxx...','..byybbyyb.....','..byybbyyb.....','..bbbbxxbb.....','..bbbbxxbb.....'];
const elf = ['..r..','..rr.','.rrrw','..yy.','.gggy','..gg.','.x.x.'];
const man = ['..xxx..','..xxx..','.xxxxx.','..wxwy.','..www..','.wwxww.','wwwwwww','wwwxwww','.iiiii.'];

function paintSprite(ctx, pattern, x, y, scale = 1) {
  pattern.forEach((row, j) => [...row].forEach((pixel, i) => {
    if (!spriteColors[pixel]) return;
    ctx.fillStyle = spriteColors[pixel];
    ctx.fillRect(Math.floor(x + i * scale), Math.floor(y + j * scale), scale, scale);
  }));
}

// Paint once per layout change, on the same two-pixel grid as the snowfall.
function makeGarland(width) {
  const strip = document.createElement('canvas');
  strip.width = width;
  strip.height = 22;
  const pen = strip.getContext('2d');
  const spans = Math.max(1, Math.round(width / 108));
  const span = width / spans;
  function wireY(x) {
    const t = (x % span) / span;
    return 1 + Math.round(8 * 4 * t * (1 - t));
  }
  pen.fillStyle = '#355149';
  for (let x = 0; x < width; x++) pen.fillRect(x, wireY(x), 1, 1);
  const colors = ['#dc554c', '#efba48', '#409579', '#599dc9'];
  for (let i = 0; i < spans * 6; i++) {
    const x = Math.floor((i + .5) * span / 6);
    const y = wireY(x);
    const color = colors[i % colors.length];
    pen.fillStyle = color;
    pen.globalAlpha = .18;
    pen.fillRect(x - 4, y + 2, 8, 8);
    pen.globalAlpha = 1;
    pen.fillStyle = '#344b44';
    pen.fillRect(x, y, 1, 3);
    pen.fillRect(x - 1, y + 2, 3, 2);
    pen.fillStyle = color;
    pen.fillRect(x - 1, y + 4, 3, 4);
    pen.fillRect(x, y + 8, 1, 1);
    pen.fillStyle = '#fff3cf';
    pen.fillRect(x - 1, y + 4, 1, 2);
  }
  return strip;
}

export default function HolidayScene({ layout }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.ResizeObserver || !window.matchMedia) return;
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const page = canvas.parentElement;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let shelves = [], flakes = [], frame, last = 0, clock = 0, credit = 0;
    let width, height;
    function flake(x, y, vy = 12) {
      return { x, y, vx: Math.random() * 6 - 3, vy, speed: 17 + Math.random() * 14, phase: Math.random() * 6, size: Math.random() < .18 ? 2 : 1 };
    }
    let garland;
    function measure() {
      const box = page.getBoundingClientRect();
      width = canvas.width = Math.ceil(box.width / 2);
      if (garland?.width !== width) garland = makeGarland(width);
      height = canvas.height = Math.ceil(box.height / 2);
      const previous = shelves;
      shelves = Array.from(page.querySelectorAll('.game-preview, .daily-panel'), node => {
        const roof = node.getBoundingClientRect();
        return snowShelf((roof.left - box.left) / 2 + 5, (roof.top - box.top) / 2, roof.width / 2 - 10);
      });
      shelves.push(snowShelf(0, height, width, true));
      shelves.forEach((shelf, index) => {
        const old = previous[index];
        shelf.depth.forEach((_, i) => {
          shelf.depth[i] = old ? old.depth[Math.floor(i * old.depth.length / shelf.depth.length)] : 1 + Math.floor(2 + 2 * Math.sin(i * .17 + index));
        });
      });
      if (!flakes.length) flakes = Array.from({ length: Math.min(240, Math.floor(width * height / 1150)) }, () => flake(Math.random() * width, Math.random() * height));
      draw();
    }
    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(garland, 0, 0);
      // Layered, stepped hills and a small village along the page's bottom margin.
      for (let x = 0; x < width; x += 4) {
        const ridge = 10 + Math.floor(4 * Math.sin(x / 24) + 5 * Math.cos(x / 52));
        ctx.fillStyle = '#c7d9df';
        ctx.fillRect(x, height - ridge, 4, ridge);
      }
      for (let x = 8; x < width; x += 41) paintSprite(ctx, fir, x, height - 24 - Math.floor(Math.sin(x) * 3), 2);
      paintSprite(ctx, cabin, width * .23, height - 24, 2);
      const progress = (clock % 26) / 26;
      const completedRows = motion.matches ? man.length : Math.min(man.length, 3 + Math.floor(progress * 10));
      paintSprite(ctx, man.slice(-completedRows), width * .72, height - 4 - completedRows * 2, 2);
      paintSprite(ctx, elf, width * .72 - 18 - 14 * Math.abs(Math.sin(progress * Math.PI * 3)), height - 17, 2);
      for (const s of shelves) s.depth.forEach((depth, i) => {
        if (!depth) return;
        ctx.fillStyle = '#a2c2cc';
        ctx.fillRect(Math.floor(s.x) + i * 2, Math.floor(s.y - depth), 2, depth);
        ctx.fillStyle = '#f9ffff';
        ctx.fillRect(Math.floor(s.x) + i * 2, Math.floor(s.y - depth), 2, Math.min(2, depth));
      });
      ctx.fillStyle = '#eafaff';
      for (const p of flakes) ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }
    function tick(now) {
      const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
      last = now;
      clock += dt;
      credit += width * .09 * dt;
      while (credit >= 1) {
        if (flakes.length < 850) flakes.push(flake(Math.random() * width, -2));
        credit--;
      }
      flakes = flakes.filter(p => advanceFlake(p, dt, 3 + 6 * Math.sin(clock * .3 + p.phase) + 4 * Math.sin(p.y / 42), shelves) && p.y < height + 2 && p.x > -3 && p.x < width + 3);
      draw();
      shelves.forEach((s, i) => {
        const elapsed = (clock + i * 7) % 34;
        if (s.ground || elapsed < 22 || elapsed >= 30) return;
        const bin = Math.floor((elapsed - 22) / 8 * s.depth.length);
        const lastBin = Math.max(0, Math.floor((elapsed - dt - 22) / 8 * s.depth.length));
        for (let j = lastBin; j <= bin; j++) {
          const removed = s.depth[j];
          s.depth[j] = 0;
          for (let grain = 0; grain < removed && flakes.length < 850; grain++) {
            const spray = flake(s.x + bin * 2 + 2, s.y - grain - 2, -9 - Math.random() * 9);
            spray.vx = 18 + Math.random() * 10;
            flakes.push(spray);
          }
        }
        paintSprite(ctx, plow, s.x + bin * 2 - 13, s.y - 8);
      });
      frame = requestAnimationFrame(tick);
    }
    function resume() {
      cancelAnimationFrame(frame);
      last = 0;
      if (!document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
      else draw();
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(page);
    page.querySelectorAll('.game-preview, .daily-panel, .games-intro').forEach(node => observer.observe(node));
    motion.addEventListener('change', resume);
    document.addEventListener('visibilitychange', resume);
    resume();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener('change', resume);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [layout]);
  return <canvas ref={ref} className="holiday-scene" aria-hidden="true" />;
}
