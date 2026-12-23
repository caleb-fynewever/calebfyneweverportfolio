import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  VIEW_W,
  VIEW_H,
  TILE,
  PLAYER_W,
  formatCentis,
  generateRidgeCourse,
  createInitialRunner,
  stepRidgeRun,
} from './engines/ridgeRunEngine';

const MAX_ATTEMPTS = 3;

function drawPixelSprite(ctx, pattern, x, y, palette) {
  for (let r = 0; r < pattern.length; r++) {
    const row = pattern[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.') continue;
      ctx.fillStyle = palette[ch] || ch;
      ctx.fillRect(Math.round(x + c), Math.round(y + r), 1, 1);
    }
  }
}

const TREE_SPRITE = [
  '...l...',
  '..lgl..',
  '..ggg..',
  '.lgggl.',
  '.ggdgg.',
  'dggdggd',
  '...b...',
  '...b...',
];

const POST_BOOTH_SPRITE = [
  '..rrrr......',
  '.rrrrrr.....',
  'rrrrrrrr....',
  '.byybby.....',
  '.bbbbbb.....',
  '.bbyybb.....',
  '.bbbbxx.....',
  '.bbbbxx.....',
];

const PALETTE = {
  l: '#5d8c61',
  g: '#42726a',
  d: '#284e4b',
  b: '#86604a',
  r: '#c35442',
  y: '#edb653',
  x: '#233b4a',
};

function drawCourier(ctx, x, y, runner, isGhost = false) {
  const px = Math.round(x);
  const py = Math.round(y);
  ctx.save();
  if (isGhost) {
    ctx.globalAlpha = 0.42;
  } else if (runner.stunTimer > 0 && Math.floor(runner.animClock * 20) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  // Trailing crimson cape/ribbon reacting to movement.
  const scarfDir = runner.facing >= 0 ? -1 : 1;
  const flutter = Math.round(Math.sin(runner.animClock * 18) * (Math.abs(runner.vx) > 20 ? 1 : 0));
  ctx.fillStyle = isGhost ? '#8ca89c' : '#c35442';
  ctx.fillRect(px + (runner.facing >= 0 ? 0 : PLAYER_W - 2) + scarfDir * 2, py + 3 + flutter, 3, 2);

  // Brass cap & spruce tunic.
  ctx.fillStyle = isGhost ? '#d9e3d5' : '#edb653';
  ctx.fillRect(px + 1, py, 6, 2);
  ctx.fillStyle = isGhost ? '#8ca89c' : '#233b4a';
  ctx.fillRect(px + 1, py + 2, 6, 6);

  // Crisp pixel eye.
  ctx.fillStyle = '#f6f5ea';
  const eyeX = runner.facing >= 0 ? px + 5 : px + 2;
  ctx.fillRect(eyeX, py + 2, 1, 1);

  // Animated legs.
  ctx.fillStyle = isGhost ? '#8ca89c' : '#284e4b';
  const stride = runner.grounded && Math.abs(runner.vx) > 15 ? (Math.floor(runner.animClock * 12) % 2) : 0;
  ctx.fillRect(px + 1 + stride, py + 8, 2, 2);
  ctx.fillRect(px + 5 - stride, py + 8, 2, 2);
  ctx.restore();
}

export default function RidgeRun({ day, draft, onDraft, onFinish }) {
  const course = useMemo(() => generateRidgeCourse(day), [day]);
  const attempts = useMemo(() => (Array.isArray(draft?.attempts) ? draft.attempts : []), [draft]);
  const done = Boolean(draft?.done || attempts.length >= MAX_ATTEMPTS);

  const [phase, setPhase] = useState(() => (done ? 'done' : draft?.activeRun ? 'running' : 'ready'));
  const [liveCentis, setLiveCentis] = useState(() => (
    draft?.activeRun ? Math.max(0, Math.round((Date.now() - draft.activeRun.startedAt) / 10)) : 0
  ));
  const [fallsCount, setFallsCount] = useState(() => draft?.activeRun?.falls ?? 0);
  const [lastRunInfo, setLastRunInfo] = useState(null);

  const canvasRef = useRef(null);
  const keysRef = useRef({ left: false, right: false, jumpHeld: false, jumpJustPressed: false });
  const touchRef = useRef({ left: false, right: false, jumpHeld: false, jumpJustPressed: false });
  const simRef = useRef(null);
  const activeStartedAtRef = useRef(null);
  const activeStartedAt = draft?.activeRun?.startedAt ?? null;
  const latestPropsRef = useRef({ attempts, activeRun: draft?.activeRun, onDraft, onFinish });
  latestPropsRef.current = { attempts, activeRun: draft?.activeRun, onDraft, onFinish };

  const ghostKey = `cf-ridge-ghost-${day}`;

  const initSim = useCallback((existingActiveRun) => {
    let savedGhost = null;
    try { savedGhost = JSON.parse(localStorage.getItem(ghostKey)); } catch { savedGhost = null; }
    const elapsedMs = existingActiveRun ? Math.max(0, Date.now() - existingActiveRun.startedAt) : 0;
    const runner = createInitialRunner(course);
    if (existingActiveRun?.falls) runner.falls = existingActiveRun.falls;

    activeStartedAtRef.current = existingActiveRun?.startedAt ?? null;
    simRef.current = {
      runner,
      elapsedMs,
      lastRecordedAt: -100,
      recording: [],
      ghost: savedGhost,
      particles: [],
    };
  }, [course, ghostKey]);

  useEffect(() => {
    if (done) {
      setPhase('done');
      return;
    }
    const currentActive = latestPropsRef.current.activeRun;
    if (activeStartedAt != null) {
      if (activeStartedAtRef.current !== activeStartedAt) {
        initSim(currentActive);
      }
      setPhase('running');
    } else if (!simRef.current || activeStartedAtRef.current !== null) {
      initSim(null);
      setPhase('ready');
      setLiveCentis(0);
      setFallsCount(0);
    }
  }, [course, done, activeStartedAt, initSim]);

  const startAttempt = useCallback(() => {
    if (done || phase === 'running') return;
    const now = Date.now();
    initSim({ startedAt: now, falls: 0 });
    setPhase('running');
    setLiveCentis(0);
    setFallsCount(0);
    setLastRunInfo(null);
    onDraft({
      attempts,
      activeRun: { startedAt: now, falls: 0 },
      done: false,
    });
  }, [done, phase, initSim, onDraft, attempts]);

  useEffect(() => {
    function onKeyDown(e) {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) return;
      if (done) return;

      const isLeft = e.code === 'ArrowLeft' || e.code === 'KeyA';
      const isRight = e.code === 'ArrowRight' || e.code === 'KeyD';
      const isJump = e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space';

      if (!isLeft && !isRight && !isJump) return;
      e.preventDefault();

      if (phase === 'ready') {
        startAttempt();
      }
      if (isLeft) keysRef.current.left = true;
      if (isRight) keysRef.current.right = true;
      if (isJump) {
        if (!keysRef.current.jumpHeld) keysRef.current.jumpJustPressed = true;
        keysRef.current.jumpHeld = true;
      }
    }

    function onKeyUp(e) {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keysRef.current.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keysRef.current.right = false;
      if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') keysRef.current.jumpHeld = false;
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [done, phase, startAttempt]);

  useEffect(() => {
    if (done) return undefined;
    let rafId;
    let last = performance.now();
    let hudAccum = 0;

    function renderFrame(ctx, sim, camX) {
      // Crisp daytime sky matching the paper/sage palette.
      ctx.fillStyle = '#e7ede0';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      // Distant parallax ridges.
      ctx.fillStyle = '#ced9c9';
      for (let x = 0; x < VIEW_W; x += 4) {
        const wx = x + Math.floor(camX * 0.25);
        const ridge = 36 + Math.floor(14 * Math.sin(wx / 26) + 10 * Math.cos(wx / 53));
        ctx.fillRect(x, VIEW_H - ridge, 4, ridge);
      }

      // Parallax trees & start post booth.
      for (let tx = 40; tx < course.width; tx += 92) {
        const sx = Math.round(tx - camX * 0.55);
        if (sx > -12 && sx < VIEW_W + 12) {
          drawPixelSprite(ctx, TREE_SPRITE, sx, 114, PALETTE);
        }
      }

      const boothX = Math.round(6 - camX);
      if (boothX > -20 && boothX < VIEW_W) {
        drawPixelSprite(ctx, POST_BOOTH_SPRITE, boothX, 122, PALETTE);
      }

      // Tile grid within camera viewport.
      const startCol = Math.max(0, Math.floor(camX / TILE) - 1);
      const endCol = Math.min(course.cols - 1, Math.ceil((camX + VIEW_W) / TILE) + 1);

      for (let r = 0; r < course.rows; r++) {
        for (let c = startCol; c <= endCol; c++) {
          const ch = course.grid[r][c];
          if (ch === '.') continue;
          const x = Math.round(c * TILE - camX);
          const y = r * TILE;

          if (ch === '#') {
            ctx.fillStyle = '#34473f';
            ctx.fillRect(x, y, TILE, TILE);
            const above = r > 0 ? course.grid[r - 1][c] : '.';
            if (above !== '#') {
              ctx.fillStyle = '#5d8c61';
              ctx.fillRect(x, y, TILE, 3);
              ctx.fillStyle = '#3f6450';
              ctx.fillRect(x, y + 3, TILE, 1);
            }
          } else if (ch === '=') {
            const state = sim.runner.crumbleTimers[`${r},${c}`];
            if (state?.state === 'gone') continue;
            const jiggle = state?.state === 'shaking' ? (Math.floor(sim.runner.animClock * 40) % 2 ? 1 : -1) : 0;
            ctx.fillStyle = '#9c7149';
            ctx.fillRect(x + jiggle, y, TILE, 5);
            ctx.fillStyle = '#c49866';
            ctx.fillRect(x + jiggle, y, TILE, 2);
            ctx.fillStyle = '#593d24';
            ctx.fillRect(x + 3 + jiggle, y + 2, 1, 2);
            ctx.fillRect(x + 7 + jiggle, y + 1, 1, 3);
          } else if (ch === '^') {
            ctx.fillStyle = '#9e3f32';
            ctx.fillRect(x + 1, y + 7, 3, 3);
            ctx.fillRect(x + 2, y + 4, 1, 3);
            ctx.fillRect(x + 6, y + 7, 3, 3);
            ctx.fillRect(x + 7, y + 4, 1, 3);
            ctx.fillStyle = '#f6f5ea';
            ctx.fillRect(x + 2, y + 4, 1, 1);
            ctx.fillRect(x + 7, y + 4, 1, 1);
          } else if (ch === 'S') {
            const popped = (sim.runner.springPop[`${r},${c}`] || 0) > 0;
            const sy = popped ? y + 2 : y + 5;
            ctx.fillStyle = '#86604a';
            ctx.fillRect(x + 1, y + 8, 8, 2);
            ctx.fillStyle = '#edb653';
            ctx.fillRect(x + 1, sy, 8, 3);
            ctx.fillStyle = '#fff2bd';
            ctx.fillRect(x + 2, sy, 6, 1);
          } else if (ch === 'L') {
            const lit = Boolean(sim.runner.litCheckpoints[`${r},${c}`]);
            ctx.fillStyle = '#233b4a';
            ctx.fillRect(x + 4, y + 2, 2, 8);
            ctx.fillStyle = lit ? '#ffcf68' : '#506367';
            ctx.fillRect(x + 2, y, 6, 5);
            if (lit) {
              ctx.fillStyle = '#fff2bd';
              ctx.fillRect(x + 3, y + 1, 4, 3);
            }
          } else if (ch === 'F') {
            ctx.fillStyle = '#233b4a';
            ctx.fillRect(x + 2, y - 10, 2, 20);
            ctx.fillStyle = '#c35442';
            ctx.fillRect(x + 4, y - 10, 7, 5);
            ctx.fillStyle = '#edb653';
            ctx.fillRect(x + 5, y - 9, 2, 2);
          }
        }
      }

      // Personal best ghost runner.
      if (phase === 'running' && sim.ghost?.frames?.length) {
        const frameIdx = Math.min(sim.ghost.frames.length - 1, Math.floor(sim.elapsedMs / 33));
        const [gx, gy, gf] = sim.ghost.frames[frameIdx];
        drawCourier(ctx, gx - camX, gy, { ...sim.runner, facing: gf, vx: 60 }, true);
      }

      // Particles.
      for (const p of sim.particles) {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - camX), Math.round(p.y), 2, 2);
      }

      // Pixel courier.
      drawCourier(ctx, sim.runner.x - camX, sim.runner.y, sim.runner, false);
    }

    function tick(now) {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const sim = simRef.current;
      const canvas = canvasRef.current;

      if (sim && canvas) {
        if (phase === 'running') {
          sim.elapsedMs += dt * 1000;

          const input = {
            left: keysRef.current.left || touchRef.current.left,
            right: keysRef.current.right || touchRef.current.right,
            jumpHeld: keysRef.current.jumpHeld || touchRef.current.jumpHeld,
            jumpPressed: keysRef.current.jumpJustPressed || touchRef.current.jumpJustPressed,
          };
          keysRef.current.jumpJustPressed = false;
          touchRef.current.jumpJustPressed = false;

          const { runner, events } = stepRidgeRun(sim.runner, input, course, dt);
          sim.runner = runner;

          if (!runner.grounded && runner.wallDir !== 0 && runner.vy > 10 && Math.random() < 0.35) {
            sim.particles.push({
              x: runner.wallDir > 0 ? runner.x + PLAYER_W : runner.x,
              y: runner.y + 4,
              vx: -runner.wallDir * (12 + Math.random() * 14),
              vy: -12,
              life: 0.22,
              color: '#d8dcc8',
            });
          }

          for (const ev of events) {
            if (ev.type === 'jump' || ev.type === 'walljump' || ev.type === 'spring' || ev.type === 'checkpoint') {
              const color = ev.type === 'checkpoint' || ev.type === 'spring' ? '#ffcf68' : '#f6f5ea';
              for (let k = 0; k < 6; k++) {
                sim.particles.push({
                  x: ev.x,
                  y: ev.y,
                  vx: (Math.random() - 0.5) * 60,
                  vy: -15 - Math.random() * 45,
                  life: 0.35,
                  color,
                });
              }
            } else if (ev.type === 'fall') {
              setFallsCount(runner.falls);
              sim.particles = [];
              if (ev.x != null) {
                for (let k = 0; k < 8; k++) {
                  sim.particles.push({
                    x: ev.x,
                    y: ev.y,
                    vx: (Math.random() - 0.5) * 70,
                    vy: -20 - Math.random() * 40,
                    life: 0.3,
                    color: '#d8dcc8',
                  });
                }
              }
              const { attempts: curAttempts, activeRun: curActive, onDraft: saveDraftFn } = latestPropsRef.current;
              if (curActive) {
                saveDraftFn({ attempts: curAttempts, activeRun: { ...curActive, falls: runner.falls }, done: false });
              }
            } else if (ev.type === 'finish') {
              const { attempts: curAttempts, onDraft: saveDraftFn, onFinish: finishFn } = latestPropsRef.current;
              const centis = Math.max(100, Math.round(sim.elapsedMs / 10));
              const nextAttempts = [...curAttempts, centis];
              const bestCentis = Math.min(...nextAttempts);
              const isDone = nextAttempts.length >= MAX_ATTEMPTS;

              if (!sim.ghost || centis < sim.ghost.centis) {
                const payload = { centis, frames: sim.recording };
                sim.ghost = payload;
                try { localStorage.setItem(ghostKey, JSON.stringify(payload)); } catch { /* Optional storage */ }
              }

              setLastRunInfo({ centis, runNumber: nextAttempts.length, falls: runner.falls });
              setPhase(isDone ? 'done' : 'ready');
              saveDraftFn({ attempts: nextAttempts, activeRun: null, done: isDone });

              const splits = nextAttempts.map((c, idx) => `run ${idx + 1}: ${formatCentis(c)}`).join(' · ');
              finishFn({
                primaryScore: bestCentis,
                displayMetric: formatCentis(bestCentis),
                secondaryMetric: `${nextAttempts.length}/3 runs · ${runner.falls} ${runner.falls === 1 ? 'fall' : 'falls'}`,
                elapsedSeconds: Math.max(1, Math.round(bestCentis / 100)),
                title: isDone ? 'ridge run complete' : `attempt ${nextAttempts.length} complete`,
                detail: `fastest: ${formatCentis(bestCentis)} (${splits})`,
                share: `${formatCentis(bestCentis)} (${splits})`,
              });
              break;
            }
          }

          if (sim.elapsedMs - sim.lastRecordedAt >= 33) {
            sim.lastRecordedAt = sim.elapsedMs;
            sim.recording.push([Math.round(runner.x), Math.round(runner.y), runner.facing]);
          }
        }

        sim.particles = sim.particles
          .map(p => ({ ...p, x: p.x + p.vx * dt, y: p.y + p.vy * dt, life: p.life - dt }))
          .filter(p => p.life > 0);

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          const camX = Math.max(0, Math.min(course.width - VIEW_W, sim.runner.x - 105));
          renderFrame(ctx, sim, camX);
        }

        hudAccum += dt;
        if (hudAccum >= 0.05 && phase === 'running') {
          hudAccum = 0;
          setLiveCentis(Math.round(sim.elapsedMs / 10));
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [course, done, phase, ghostKey]);

  function bindTouch(key) {
    return {
      onPointerDown: e => {
        e.preventDefault();
        if (phase === 'ready') startAttempt();
        if (key === 'jump') {
          if (!touchRef.current.jumpHeld) touchRef.current.jumpJustPressed = true;
          touchRef.current.jumpHeld = true;
        } else {
          touchRef.current[key] = true;
        }
      },
      onPointerUp: () => {
        if (key === 'jump') touchRef.current.jumpHeld = false;
        else touchRef.current[key] = false;
      },
      onPointerLeave: () => {
        if (key === 'jump') touchRef.current.jumpHeld = false;
        else touchRef.current[key] = false;
      },
      onPointerCancel: () => {
        if (key === 'jump') touchRef.current.jumpHeld = false;
        else touchRef.current[key] = false;
      },
    };
  }

  if (done) return null;

  const bestSoFar = attempts.length ? Math.min(...attempts) : null;
  const attemptNumber = Math.min(MAX_ATTEMPTS, attempts.length + 1);

  return (
    <div className="game-stage ridge-play">
      <div className="arcade-hud ridge-hud">
        <span>attempt {attemptNumber}/{MAX_ATTEMPTS}</span>
        <strong>{formatCentis(liveCentis)}</strong>
        <span>{bestSoFar != null ? `best ${formatCentis(bestSoFar)}` : `falls ${fallsCount}`}</span>
      </div>

      <div className="ridge-stage">
        <canvas
          ref={canvasRef}
          className="ridge-canvas"
          width={VIEW_W}
          height={VIEW_H}
          aria-label="Ridge Run pixel platformer course"
        />
        {phase === 'ready' && (
          <div className="ridge-overlay">
            {lastRunInfo ? (
              <p>
                run {lastRunInfo.runNumber} finished in <strong>{formatCentis(lastRunInfo.centis)}</strong>
              </p>
            ) : (
              <p>fastest time of 3 daily attempts wins</p>
            )}
            <button type="button" className="game-primary ridge-start" onClick={startAttempt}>
              start attempt {attemptNumber} of {MAX_ATTEMPTS}
            </button>
          </div>
        )}
      </div>

      <div className="ridge-pad" role="group" aria-label="Platformer controls">
        <div className="ridge-dir">
          <button type="button" className="game-secondary" aria-label="Move left" {...bindTouch('left')}>◀</button>
          <button type="button" className="game-secondary" aria-label="Move right" {...bindTouch('right')}>▶</button>
        </div>
        <button type="button" className="game-primary ridge-jump" aria-label="Jump" {...bindTouch('jump')}>
          jump
        </button>
      </div>

      {attempts.length > 0 && (
        <div className="ridge-splits" aria-label="Completed attempt times">
          {attempts.map((c, idx) => (
            <span key={idx} className={c === bestSoFar ? 'is-best' : ''}>
              run {idx + 1}: {formatCentis(c)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
