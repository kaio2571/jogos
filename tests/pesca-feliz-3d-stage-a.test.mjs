import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../pesca-feliz-3d.html', import.meta.url), 'utf8');

test('fishing sessions have no countdown or forced time limit', () => {
  assert.doesNotMatch(html, /id="timer"|timerSeconds|time<=0|time=60|Tempo esgotado/);
  assert.match(html, /function start\(\)\{/);
  assert.match(html, /if\(hook\.mode==='idle'\)\{/);
});

test('captured fish add their value to the round score', () => {
  assert.match(html, /score\+=Math\.max\(0,Math\.round\(f\.ty\.v\|\|0\)\)/);
});

test('best score is restored and persisted', () => {
  assert.match(html, /best=Math\.max\(0,Number\(localStorage\.getItem\('pesca3d-recorde'\)\)\|\|0\)/);
  assert.match(html, /localStorage\.setItem\('pesca3d-recorde',String\(best\)\)/);
});

test('starting a session resets score without resetting progression', () => {
  const start = html.match(/function start\(\)\{[\s\S]*?\n\}/)?.[0] ?? '';
  assert.match(start, /score=0/);
  assert.match(start, /hook\.caught=\[\]/);
  assert.doesNotMatch(start, /money=0|bag=\[\]|up\.line=1/);
  assert.match(start, /ov\.classList\.remove\('menu-screen'\)/);
  assert.match(start, /ov\.style\.display='none'/);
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

test('the HUD has no countdown and the interface reserves separate control zones', () => {
  assert.match(html, /aria-label="Indicadores da pescaria"/);
  assert.match(html, /#hud\{left:12px!important;right:150px!important/);
  assert.match(html, /#musicBtn\{top:12px!important;right:12px!important/);
  assert.match(html, /#touchControls\{z-index:6!important\}/);
});
