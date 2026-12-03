// Coordinates are simulation pixels (two CSS pixels). Each bin stores snow depth.
export function snowShelf(x, y, width, ground = false) {
  return { x, y, ground, depth: new Uint8Array(Math.max(1, Math.floor(width / 2))) };
}

export function settle(shelf, bin) {
  const heights = shelf.depth;
  // Loose snow slips toward the lower neighbor until the local slope holds.
  while (true) {
    const left = bin > 0 ? heights[bin - 1] : Infinity;
    const right = bin + 1 < heights.length ? heights[bin + 1] : Infinity;
    if (Math.min(left, right) + 2 >= heights[bin]) break;
    bin += left < right ? -1 : 1;
  }
  heights[bin] = Math.min(shelf.ground ? 18 : 10, heights[bin] + 1);
}

export function advanceFlake(flake, dt, wind, shelves) {
  const oldY = flake.y;
  flake.vx += (wind - flake.vx) * Math.min(1, dt * 1.6);
  flake.vy = Math.min(flake.speed, flake.vy + 34 * dt);
  flake.x += flake.vx * dt;
  flake.y += flake.vy * dt;
  for (const shelf of shelves) {
    const bin = Math.floor((flake.x - shelf.x) / 2);
    if (bin < 0 || bin >= shelf.depth.length) continue;
    const surface = shelf.y - shelf.depth[bin];
    if (oldY <= surface && flake.y >= surface) {
      settle(shelf, bin);
      return false;
    }
  }
  return true;
}
