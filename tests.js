/**
 * Test suite for the Analog Clock application.
 * Run: node tests.js
 */

const fs = require('fs');
const assert = require('assert');

const html = fs.readFileSync('./index.html', 'utf-8');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  PASS  ${name}`);
    passed++;
  } catch (e) {
    console.log(`  FAIL  ${name}`);
    console.log(`        ${e.message}`);
    failed++;
  }
}

console.log('\n--- HTML Structure Tests ---\n');

test('Has DOCTYPE declaration', () => {
  assert.ok(html.startsWith('<!DOCTYPE html>'), 'Missing DOCTYPE');
});

test('Has viewport meta tag for responsiveness', () => {
  assert.ok(html.includes('name="viewport"'), 'Missing viewport meta');
  assert.ok(html.includes('width=device-width'), 'Missing width=device-width');
  assert.ok(html.includes('initial-scale=1'), 'Missing initial-scale=1');
});

test('Has canvas element with id', () => {
  assert.ok(html.includes('<canvas id="clockCanvas"'), 'Missing canvas element');
});

test('Has digital time display element', () => {
  assert.ok(html.includes('id="digitalTime"'), 'Missing digital time element');
});

test('Has page title', () => {
  assert.ok(/<title>.+<\/title>/.test(html), 'Missing or empty title');
});

console.log('\n--- CSS / Responsiveness Tests ---\n');

test('Uses flexbox for centering', () => {
  assert.ok(html.includes('display: flex'), 'Missing flexbox layout');
});

test('Uses relative units (vw/vh/min) for clock sizing', () => {
  assert.ok(/min\(.*vw.*vh/.test(html), 'Clock should use viewport-relative sizing');
});

test('Has media query for small screens', () => {
  assert.ok(/@media/.test(html), 'Missing media query for responsive design');
});

test('Canvas is set to 100% width/height for responsiveness', () => {
  assert.ok(html.includes('width: 100%'), 'Canvas should scale to container');
});

test('No fixed widths over 400px', () => {
  const fixedWidths = html.match(/width:\s*(\d+)px/g) || [];
  for (const w of fixedWidths) {
    const val = parseInt(w.match(/(\d+)/)[1]);
    assert.ok(val <= 400, `Fixed width ${val}px exceeds 400px`);
  }
});

console.log('\n--- Clock Drawing / Canvas Tests ---\n');

test('Uses getContext 2d for canvas rendering', () => {
  assert.ok(html.includes("getContext('2d')"), 'Missing 2d context');
});

test('Draws hour markers (loop to 60)', () => {
  assert.ok(/for\s*\(.*60/.test(html), 'Should iterate to 60 for minute markers');
});

test('Draws hour numbers (1-12)', () => {
  assert.ok(html.includes('fillText'), 'Should use fillText for hour numbers');
});

test('Handles device pixel ratio for sharp rendering', () => {
  assert.ok(html.includes('devicePixelRatio'), 'Should account for devicePixelRatio');
});

test('Has radial gradient for clock face', () => {
  assert.ok(html.includes('createRadialGradient'), 'Should use radial gradient for face');
});

console.log('\n--- Clock Hands / Animation Tests ---\n');

test('Uses requestAnimationFrame for smooth animation', () => {
  assert.ok(html.includes('requestAnimationFrame'), 'Must use requestAnimationFrame');
});

test('Calculates smooth second hand with milliseconds', () => {
  assert.ok(html.includes('getMilliseconds'), 'Should use milliseconds for smooth seconds');
});

test('Calculates hours, minutes, and seconds from Date', () => {
  assert.ok(html.includes('getHours'), 'Missing getHours');
  assert.ok(html.includes('getMinutes'), 'Missing getMinutes');
  assert.ok(html.includes('getSeconds'), 'Missing getSeconds');
});

test('Has distinct styling for hour, minute, and second hands', () => {
  const handCalls = (html.match(/drawHand\(/g) || []).length;
  assert.ok(handCalls >= 3, `Expected 3 drawHand calls, found ${handCalls}`);
});

test('Second hand has different color (red accent)', () => {
  assert.ok(html.includes('#ff6b6b'), 'Second hand should have red accent color');
});

test('Has center cap drawn over hands', () => {
  // Center cap is drawn after hands — check for small arc after drawHand calls
  const lastDrawHand = html.lastIndexOf('drawHand');
  const centerArc = html.indexOf('ctx.arc(cx, cy, radius * 0.04', lastDrawHand);
  assert.ok(centerArc > lastDrawHand, 'Center cap should be drawn after hands');
});

console.log('\n--- Time Accuracy Tests ---\n');

test('Uses new Date() for current time (not cached)', () => {
  assert.ok(html.includes('new Date()'), 'Should create fresh Date each frame');
});

test('Converts 24h to 12h format', () => {
  assert.ok(html.includes('% 12'), 'Should convert hours to 12-hour format');
});

test('Smooth interpolation: seconds include millis fraction', () => {
  assert.ok(html.includes('millis / 1000'), 'Seconds should interpolate with millis');
});

test('Smooth interpolation: minutes include seconds fraction', () => {
  assert.ok(html.includes('smoothSeconds / 60'), 'Minutes should interpolate with seconds');
});

test('Smooth interpolation: hours include minutes fraction', () => {
  assert.ok(html.includes('smoothMinutes / 60'), 'Hours should interpolate with minutes');
});

console.log('\n--- Cross-Browser Compatibility Tests ---\n');

test('Uses standard Canvas API (no vendor prefixes)', () => {
  assert.ok(!html.includes('webkitGetContext'), 'Should not use webkit prefix');
  assert.ok(!html.includes('mozGetContext'), 'Should not use moz prefix');
});

test('Uses standard requestAnimationFrame', () => {
  assert.ok(!html.includes('webkitRequestAnimationFrame'), 'No webkit rAF prefix');
});

test('Has font fallback chain', () => {
  assert.ok(html.includes('system-ui, sans-serif'), 'Should have font fallbacks');
});

test('Uses box-sizing border-box reset', () => {
  assert.ok(html.includes('box-sizing: border-box'), 'Should use border-box reset');
});

test('Window resize handler exists', () => {
  assert.ok(html.includes("addEventListener('resize'"), 'Should handle window resize');
});

// Summary
console.log(`\n=============================`);
console.log(`  Results: ${passed} passed, ${failed} failed`);
console.log(`=============================\n`);

process.exit(failed > 0 ? 1 : 0);
