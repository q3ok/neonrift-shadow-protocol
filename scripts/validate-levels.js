const fs = require('fs');
const vm = require('vm');
const src = fs.readFileSync('public/src/data/levels.js', 'utf8');
const code = src
  .replace(/import .+;/g, '')
  .replace(/export /g, '')
  .replace(/\bconst\b/g, 'var');
const ctx = { console, Array, Math, JSON };
vm.createContext(ctx);
vm.runInContext(code, ctx);
const LEVELS = ctx.LEVELS;
console.log('Total levels: ' + LEVELS.length);
for (let i = 0; i < LEVELS.length; i++) {
  const L = LEVELS[i];
  const rowCount = L.tiles.length;
  const wrongRows = L.tiles.filter(r => r.length !== L.width);
  const status = wrongRows.length ? ' BAD_COLS:' + wrongRows.length : ' cols_ok';
  console.log(
    'L' + (i + 1) + ' ' + JSON.stringify(L.name) +
    ' ' + L.width + 'x' + L.height +
    ' act=' + L.act +
    ' boss=' + L.isBossLevel +
    ' theme=' + L.bgTheme +
    ' rows=' + rowCount + '/' + L.height +
    ' enemies=' + L.enemies.length +
    ' shards=' + L.shards.length +
    status
  );
}
