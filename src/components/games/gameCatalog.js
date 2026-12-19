export const GAMES = [
  { id: 'stamp-works', title: 'stamp works', description: 'carve a little postage stamp from its edge clues.', rules: 'ink the squares to reveal the stamp. each edge number is the length of a solid ink run.', help: 'Read rows from the left and columns from the top. A clue of 1 2 means one ink square, at least one blank, then two ink squares. Tap a square again to clear it.' },
  { id: 'word-spool', title: 'word spool', description: 'unwind three words, two letters at a time.', rules: 'read the clue and stitch the letter pairs together in order.', help: 'Each spool has two extra pairs. Tap Undo to take back the last pair. A wrong word costs five seconds and lets you try again.' },
  { id: 'lantern-call', title: 'lantern call', description: 'watch the lantern keeper’s signal and send it back.', rules: 'watch which lanterns flash, then tap them in the same order', help: 'Every lantern has a number and shape. The signals grow from three flashes to five. Replay a signal whenever you need to. Each replay after the first viewing adds five seconds.' },
  { id: 'parcel-scale', title: 'parcel scale', description: 'pack the right parcels for a tiny post office.', rules: 'choose the requested number of parcels whose weights add up to the order.', help: 'Tap a selected parcel to put it back. Your running weight appears on the scale. Fill three orders to finish the shift.' },
  {
    id: 'ridge-run',
    title: 'ridge run',
    description: 'sprint, bounce, and wall-kick across a pixel obstacle course. fastest of 3 daily runs wins.',
    rules: 'reach the finish flag as fast as you can. you get 3 timed attempts per puzzle date.',
    help: 'Move with A/D or Arrow keys and jump with W, Up, or Space (or use the buttons below). Wall-kick off walls, bounce on gold springs, and cross crumbling bridges before they give way. Falling resets the bridges and returns you to your last lit lantern while the clock keeps running.',
    maxAttempts: 3,
  },
].map(game => ({ ...game, sortDir: 'asc', supportsEndless: false }));
export const GAME_IDS = GAMES.map(game => game.id);
export const GAME_BY_ID = Object.fromEntries(GAMES.map(game => [game.id, game]));
