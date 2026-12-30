export const GAMES = [
  {
    id: 'rare-bird', title: 'rarebeak', url: 'https://rarebeak.com/', category: 'trivia', sortDir: 'desc',
    description: 'Find unusual answers to five prompts. Make your rare letters count.',
    rules: 'Name something in each category and try to use the bonus letters.',
    help: 'Each distinct letter scores once per answer. J, Q, X and Z earn 10 each. Other letters earn 3 each. Each highlighted letter adds 15 more. You can preview your points before locking in.',
  },
  {
    id: 'ridge-run', title: 'ridge run', category: 'platformer',
    description: 'Sprint, bounce and wall-kick across the ridge. Fastest of three runs wins.',
    rules: 'Reach the finish flag as fast as you can. You get 3 timed attempts per date.',
    help: 'Move with A/D or Arrow keys and jump with W, Up, or Space (or use the buttons below). Wall-kick off walls, bounce on gold springs, and cross crumbling bridges before they give way. Falling resets the bridges and returns you to your last lit lantern while the clock keeps running.',
    maxAttempts: 3,
  },
  {
    id: 'word-spool', title: 'word spool', category: 'words',
    description: 'Unwind three mystery words, two letters at a time. Watch for decoys.',
    rules: 'Read the clue and stitch the letter pairs together in order.',
    help: 'Each spool has two extra pairs. Tap Undo to take back the last pair. A wrong word costs five seconds and lets you try again.',
  },
  {
    id: 'stamp-works', title: 'stamp works', category: 'logic',
    description: 'Follow the edge clues to ink a miniature pixel postage stamp.',
    rules: 'Ink the squares to reveal the stamp. Each edge number is the length of a solid ink run.',
    help: 'Read rows from the left and columns from the top. A clue of 1 2 means one ink square, at least one blank, then two ink squares. Tap a square again to clear it.',
  },
].map(game => ({ sortDir: 'asc', ...game }));

export const GAME_IDS = GAMES.map(game => game.id);
export const GAME_BY_ID = Object.fromEntries(GAMES.map(game => [game.id, game]));
