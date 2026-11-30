import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../pesca-feliz-3d.html', import.meta.url), 'utf8');

test('the round countdown is active only while playing and ends at zero', () => {
  assert.match(html, /if\(state==='play'\)\{\s*time=Math\.max\(0,time-dt\);\s*if\(time<=0\)endGame\(\);/);
});

test('the countdown is visible and formatted as mm:ss', () => {
  assert.match(html, /id="timer" role="timer"/);
  assert.match(html, /String\(Math\.floor\(timerSeconds\/60\)\)\.padStart\(2,'0'\)/);
  assert.match(html, /String\(timerSeconds%60\)\.padStart\(2,'0'\)/);
});

test('captured fish add their value to the round score', () => {
  assert.match(html, /score\+=Math\.max\(0,Math\.round\(f\.ty\.v\|\|0\)\)/);
});

test('best score is restored and persisted', () => {
  assert.match(html, /best=Math\.max\(0,Number\(localStorage\.getItem\('pesca3d-recorde'\)\)\|\|0\)/);
  assert.match(html, /localStorage\.setItem\('pesca3d-recorde',String\(best\)\)/);
});

test('starting a new round resets time and score without resetting progression', () => {
  const start = html.match(/function start\(\)\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(start, /score=0;time=60/);
  assert.match(start, /hook\.caught=\[\]/);
  assert.doesNotMatch(start, /money=0|bag=\[\]|up\.line=1/);
});

test('the game-over button starts a fresh round', () => {
  assert.match(html, /if\(state==='over'\)\{if\(b\)start\(\);return\}/);
  assert.match(html, /if\(state==='shop'\|\|state==='over'\)return/);
});

test('fish capture collision includes the Z axis', () => {
  const source = html.match(/function hookHitsFish\([\s\S]*?\n\}/)?.[0];
  assert.ok(source, 'hookHitsFish helper must exist');
  const hookHitsFish = new Function(`${source}; return hookHitsFish;`)();
  const fish = { x: 0, cy: -0.3, z: 0, ty: { r: 0.5 } };
  assert.equal(hookHitsFish(fish, 0, 0, 0), true);
  assert.equal(hookHitsFish({ ...fish, z: 2.3 }, 0, 0, 0), true);
  assert.equal(hookHitsFish({ ...fish, z: 2.5 }, 0, 0, 0), false);
});


test('starting from the main menu removes its forced-visible CSS class', () => {
  const start = html.match(/function start\\(\\)\\{[\\s\\S]*?\\n\\}/)?.[0] ?? '';
  assert.match(start, /ov\\.classList\\.remove\\('menu-screen'\\)/);
  assert.match(start, /ov\\.style\\.display='none'/);
});
