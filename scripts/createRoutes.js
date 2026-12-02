// GitHub Pages serves real directories, so deep links work without a SPA rewrite.
const fs = require('node:fs');
const path = require('node:path');
const build = path.join(__dirname, '..', 'build');
fs.mkdirSync(path.join(build, 'games'), { recursive: true });
fs.copyFileSync(path.join(build, 'index.html'), path.join(build, 'games', 'index.html'));
