import test from 'node:test';
import assert from 'node:assert/strict';
import { duplicateShot, updateShot } from './shotEditing.js';
const shot = { name: 'لقطة', lon: 44, lat: 15, height: 5000000, heading: 0, pitch: -1, roll: 0, durationS: 2, holdS: 0, contentIds: ['a'] };

test('duplicate inserts adjacent independent normalized shot and preserves timing/content', () => {
  const input = [shot, { ...shot, name: 'بعدها' }], result = duplicateShot(input, 0);
  assert.deepEqual(result.map(s => s.name), ['لقطة', 'لقطة نسخة', 'بعدها']);
  assert.deepEqual(result[1].contentIds, ['a']); assert.equal(result[1].durationS, 2); assert.equal(result[1].holdS, 0);
  result[1].contentIds.push('b'); assert.deepEqual(shot.contentIds, ['a']); assert.equal(input.length, 2);
  assert.ok(duplicateShot([{ ...shot, name: 'x'.repeat(80) }], 0)[1].name.length <= 80);
  assert.throws(() => duplicateShot(Array(20).fill(shot), 0)); assert.throws(() => duplicateShot([], 0));
});

test('editing preserves pose unless explicitly replaced; invalid camera pose is rejected', () => {
  const timing = { durationS: 3, holdS: 0 };
  const unchanged = updateShot('معدلة', shot, timing, [], undefined);
  assert.equal(unchanged.lon, shot.lon); assert.deepEqual(unchanged.contentIds, []); assert.equal(unchanged.durationS, 3);
  const changed = updateShot('معدلة', shot, timing, ['a'], { ...shot, lon: 70, heading: 1, fovy: 5 });
  assert.equal(changed.lon, 70); assert.equal(changed.heading, 1); assert.equal('fovy' in changed, false);
  assert.throws(() => updateShot('معدلة', shot, timing, [], { ...shot, lat: 100 }));
  assert.throws(() => updateShot('معدلة', shot, timing, [], null));
  assert.equal(shot.lon, 44);
});
