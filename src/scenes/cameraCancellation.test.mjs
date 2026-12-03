/**
 * Extraction-specific camera cancellation and replacement checks, with
 * virtual frame clocks so the behavior is deterministic without a browser.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCameraMotion } from '../scenes/cameraMotion.js';
import { createStubRenderer } from '../render/stub/index.js';
import { sampleCameraMove } from '../director/camera.js';

const move = (durationSec = 1) => ({
  from: { lat: 0, lon: 0, alt: 0, heading: 0, pitch: 0, roll: 0 },
  to: { lat: 10, lon: 20, alt: 1000, heading: 90, pitch: -30, roll: 10 },
  easing: 'linear',
  durationSec,
});

test('createCameraMotion applies, completes, cancels and rejects bad input', async () => {
  let now = 0;
  const queue = [];
  const applied = [];
  const motion = createCameraMotion({
    now: () => now,
    requestFrame: (cb) => (queue.push(cb), queue.length),
    cancelFrame: () => {},
    applyPose: (pose) => applied.push(pose),
  });
  const done = motion.play(move(), null);
  assert.equal(motion.active, true);
  assert.equal(applied.length, 1);
  now = 500;
  queue.shift()();
  assert.equal(applied.at(-1).lat, 5);
  now = 1000;
  queue.shift()();
  assert.equal(await done, true);
  assert.equal(motion.active, false);

  const cancelled = motion.play(move(2), null);
  now = 100;
  queue.shift()();
  motion.cancel();
  assert.equal(await cancelled, false);
  assert.equal(motion.active, false);

  const token = { cancelled: true };
  assert.equal(await motion.play(move(), token), false);
  const controller = new AbortController();
  const aborted = motion.play(move(), { signal: controller.signal });
  controller.abort();
  assert.equal(await aborted, false);
  assert.throws(() => motion.play({ ...move(), durationSec: 0 }, null), /duration must be positive/);
  motion.destroy();
});

test('stub camera flights complete, cancel and supersede with a result', async () => {
  const renderer = createStubRenderer();
  const first = renderer.camera.flyTo(
    { lon: 10, lat: 10, height: 1000 },
    { durationS: 1 },
  );
  assert.equal(renderer.camera.flying, true);
  renderer.testing.advance(500);
  assert.equal(renderer.camera.flying, true);
  renderer.testing.advance(600);
  assert.equal(await first.done, 'complete');
  assert.equal(renderer.camera.flying, false);

  const cancelled = renderer.camera.flyTo(
    { lon: 0, lat: 0, height: 1000 },
    { durationS: 2 },
  );
  renderer.testing.advance(100);
  cancelled.cancel();
  assert.equal(await cancelled.done, 'cancelled');
  assert.equal(renderer.camera.flying, false);

  const old = renderer.camera.flyTo({ lon: 1, lat: 1, height: 1000 }, { durationS: 5 });
  const replacement = renderer.camera.flyTo({ lon: 2, lat: 2, height: 1000 }, { durationS: 0.1 });
  assert.equal(await old.done, 'cancelled');
  renderer.testing.advance(200);
  assert.equal(await replacement.done, 'complete');
  renderer.destroy();
});

test('stub cancellation through the renderer abort signal reaches flights', async () => {
  const renderer = createStubRenderer();
  const flight = renderer.camera.flyTo(
    { lon: 30, lat: 30, height: 1000 },
    { durationS: 10 },
  );
  renderer.destroy();
  assert.equal(await flight.done, 'cancelled');
});

test('sampleCameraMove is deterministic for replay after cancellation', () => {
  const m = move();
  const a = sampleCameraMove(m, 0.25);
  const b = sampleCameraMove(m, 0.25);
  assert.deepEqual(a, b);
  const half = sampleCameraMove(m, 0.5);
  assert.deepEqual(sampleCameraMove(m, 0.75), sampleCameraMove(m, 0.75));
  assert.ok(half.lat > 0 && half.lon > 0);
});
