// GitHub Pages serves real directories, so deep links work without a SPA rewrite.
const fs = require('node:fs');
const path = require('node:path');
const build = path.join(__dirname, '..', 'build');
for (const route of ['games', 'privacy-policy', 'terms-of-service']) {
  const directory = path.join(build, route);
  fs.mkdirSync(directory, { recursive: true });
  fs.copyFileSync(path.join(build, 'index.html'), path.join(directory, 'index.html'));
}
