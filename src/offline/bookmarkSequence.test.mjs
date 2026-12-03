import test from 'node:test';
import assert from 'node:assert/strict';
import { createBookmarkSequence, sequenceTiming } from './bookmarkSequence.js';

const shot = (name) => ({ name, lon: 44, lat: 15, height: 5000000, heading: 0, pitch: -1, roll: 0 });
const flush = async () => { await Promise.resolve(); await Promise.resolve(); };
function fixture() {
  const flights = [], states = [], timers = new Map();
  let timerId = 0;
  const camera = {
    flyTo(destination, options) {
      let resolve;
      const flight = { destination, options, cancelled: false, done: new Promise((r) => { resolve = r; }), finish: () => resolve('complete'), cancel() { this.cancelled = true; resolve('cancelled'); } };
      flights.push(flight);
      return flight;
    },
  };
  const sequence = createBookmarkSequence(camera, {
    onState: (state) => states.push(state),
    setTimer(fn, ms) { const id = ++timerId; timers.set(id, { fn, ms }); return id; },
    clearTimer(id) { timers.delete(id); },
  });
  const tick = () => { for (const [id, timer] of [...timers]) { timers.delete(id); timer.fn(); } };
  return { sequence, flights, states, timers, tick };
}

test('sequence visits shots in order, preserves orientation and applies flight/hold timing', async () => {
  const { sequence, flights, states, timers, tick } = fixture();
  const completion = sequence.play([shot('a'), shot('b')], { durationS: 3, holdS: 2 });
  assert.equal(sequence.playing, true);
  assert.equal(flights[0].options.durationS, 3);
  assert.equal(flights[0].options.orientation.pitch, -1);
  flights[0].finish(); await flush();
  assert.equal([...timers.values()][0].ms, 2000);
  tick(); await flush();
  assert.equal(flights.length, 2);
  flights[1].finish(); await flush(); tick();
  assert.equal(await completion, 'complete');
  assert.equal(sequence.playing, false);
  assert.deepEqual(states.filter((s) => s.playing).map((s) => s.name), ['a', 'b']);
});

test('stop cancels only owned flight and prevents later shots', async () => {
  const { sequence, flights, timers } = fixture();
  const done = sequence.play([shot('a'), shot('b')]);
  sequence.stop();
  assert.equal(await done, 'stopped');
  assert.equal(flights[0].cancelled, true);
  assert.equal(flights.length, 1);
  assert.equal(timers.size, 0);
  sequence.stop();
});

test('stop during hold settles immediately and releases timer', async () => {
  const { sequence, flights, timers } = fixture();
  const done = sequence.play([shot('a'), shot('b')]);
  flights[0].finish(); await flush();
  assert.equal(timers.size, 1);
  sequence.stop();
  assert.equal(await done, 'stopped');
  assert.equal(timers.size, 0);
  assert.equal(flights.length, 1);
});

test('replacement playback snapshots poses and rejects callbacks from old run', async () => {
  const { sequence, flights, states } = fixture();
  const previous = sequence.play([shot('old')]);
  const shots = [shot('new')];
  const next = sequence.play(shots, { durationS: 1, holdS: 0 });
  shots[0].lon = 100;
  assert.equal(await previous, 'stopped');
  assert.equal(sequence.playing, true);
  assert.equal(flights[1].destination.lon, 44);
  flights[1].finish();
  assert.equal(await next, 'complete');
  assert.equal(states.at(-1).reason, 'complete');
});

test('external flight cancellation stops sequence rather than advancing', async () => {
  const { sequence, flights } = fixture();
  const done = sequence.play([shot('a'), shot('b')]);
  flights[0].cancel();
  assert.equal(await done, 'cancelled');
  assert.equal(flights.length, 1);
});

test('invalid timing/empty shots fail without starting a flight; failures release playing state', async () => {
  const { sequence, flights } = fixture();
  assert.throws(() => sequenceTiming(0, 2));
  assert.throws(() => sequenceTiming(1, NaN));
  await assert.rejects(sequence.play([]));
  await assert.rejects(sequence.play([{ ...shot('bad'), lat: 100 }]));
  assert.equal(flights.length, 0);
  const failed = createBookmarkSequence({ flyTo() { throw new Error('renderer'); } });
  await assert.rejects(failed.play([shot('a')]), /renderer/);
  assert.equal(failed.playing, false);
});

test('per-shot timings override defaults including zero hold, without losing legacy fallback', async () => {
  const { sequence, flights, timers, tick } = fixture();
  const done = sequence.play([{ ...shot('a'), durationS: 4, holdS: 0 }, shot('legacy')], { durationS: 2, holdS: 1 });
  assert.equal(flights[0].options.durationS, 4);
  flights[0].finish(); await flush();
  assert.equal(flights.length, 2); assert.equal(timers.size, 0);
  assert.equal(flights[1].options.durationS, 2);
  flights[1].finish(); await flush();
  assert.equal([...timers.values()][0].ms, 1000);
  tick(); assert.equal(await done, 'complete');
});


test('shot validation snapshots custom content ids while preserving empty and legacy selection', async () => {
  const { sequence, flights } = fixture();
  const selected = { ...shot('selected'), contentIds: ['first'] };
  const done = sequence.play([selected], { durationS: 1, holdS: 0 });
  selected.contentIds.push('second');
  flights[0].finish(); assert.equal(await done, 'complete');
  await assert.rejects(sequence.play([{ ...shot('bad'), contentIds: ['bad id'] }]));
});
