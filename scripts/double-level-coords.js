/**
 * Script to double all pixel-coordinate values in levels.js
 * for the 480x270 → 960x540 resolution migration.
 *
 * Doubles: x, y, x1, y1, x2, y2, patrolLeft, patrolRight
 * Does NOT touch: id, onTime, offTime, damage, width, height, W, H,
 *                 tile grid data, type strings, text strings, triggerAction
 */
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'public', 'src', 'data', 'levels.js');
let content = fs.readFileSync(filePath, 'utf8');

// Properties whose numeric values should be doubled
const coordProps = ['x', 'y', 'x1', 'y1', 'x2', 'y2', 'patrolLeft', 'patrolRight'];

for (const prop of coordProps) {
  // Match property: value patterns like "x: 48" or "patrolLeft: 320"
  // Use word boundary to avoid matching "x1" when looking for "x"
  const regex = new RegExp(`(\\b${prop}:\\s*)(\\d+)`, 'g');
  content = content.replace(regex, (match, prefix, numStr) => {
    return prefix + (parseInt(numStr, 10) * 2);
  });
}

// Also update the px comments in level headers (e.g., "1120×272 px" → "2240×544 px")
content = content.replace(/(\d+)×(\d+) px/g, (match, w, h) => {
  return `${parseInt(w, 10) * 2}×${parseInt(h, 10) * 2} px`;
});

fs.writeFileSync(filePath, content, 'utf8');
console.log('Done! All coordinate values in levels.js have been doubled.');
