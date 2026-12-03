import test from 'node:test';
import assert from 'node:assert/strict';
import { createCinematicShot, crossedEvents } from './cinematicShot.js';
const make = () => createCinematicShot({ origin: [0,0,10], impact: [100,0,0], up: [0,0,2], flightSeconds: 4, arcMeters: 20, effectSeconds: 2 });
test('cinematic flight starts at supplied muzzle, arcs and ends at exact impact', () => {
  const shot = make();
  assert.deepEqual(shot.sample(0).position, [0,0,10]);
  assert.deepEqual(shot.sample(2).position, [50,0,25]);
  assert.deepEqual(shot.sample(4).position, [100,0,0]);
  assert.equal(shot.sample(4).phase, 'impact');
  assert.equal(shot.sample(5).explosionProgress, .5);
  assert.equal(shot.sample(6).phase, 'finished');
  assert.equal(shot.sample(-1).phase, 'waiting');
  assert.deepEqual(shot.sample(2), shot.sample(2));
});
test('one-shot timeline event crossings, skips and seeking', () => {
  assert.deepEqual(crossedEvents(-1, 5, 4), ['launch', 'impact']);
  assert.deepEqual(crossedEvents(0, 4, 4), ['impact']);
  assert.deepEqual(crossedEvents(5, 1, 4), []);
  assert.deepEqual(crossedEvents(4, 5, 4), []);
});
test('rejects invalid and unbounded inputs', () => {
  for (const bad of [0, -1, Infinity, 121]) assert.throws(() => createCinematicShot({ origin:[0,0,0], impact:[1,1,1], up:[0,0,1], flightSeconds:bad }));
  assert.throws(() => createCinematicShot({ origin:[0,0,0], impact:[1,1,1], up:[0,0,0], flightSeconds:1 }));
  assert.throws(() => make().sample(NaN));
});
