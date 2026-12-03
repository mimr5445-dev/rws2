import test from 'node:test';
import assert from 'node:assert/strict';
import { videoSize, sequenceSeconds, supportedWebm, recordSequence } from './videoExport.js';

const project = { timing: { durationS: 2, holdS: 1 }, bookmarks: [{ name: 'A', durationS: 1, holdS: 0 }] };
test('video dimensions, duration limit and codec support are bounded', () => {
  assert.deepEqual(videoSize(390, 500), { width: 390, height: 500 });
  assert.deepEqual(videoSize(4000, 3000), { width: 960, height: 720 });
  assert.throws(() => videoSize(0, 20));
  assert.equal(sequenceSeconds(project), 1);
  assert.equal(sequenceSeconds({ ...project, bookmarks: [{}] }), 3);
  assert.throws(() => sequenceSeconds({ ...project, bookmarks: [] }));
  assert.throws(() => sequenceSeconds({ ...project, bookmarks: Array(3).fill({ durationS: 30, holdS: 30 }) }));
  assert.equal(supportedWebm(null), null);
  assert.equal(supportedWebm({ isTypeSupported: type => type.includes('vp8') }), 'video/webm;codecs=vp8');
});

async function withRecorder(run) {
  const names = ['document', 'MediaRecorder', 'requestAnimationFrame', 'cancelAnimationFrame'];
  const originals = names.map(name => Object.getOwnPropertyDescriptor(globalThis, name));
  const texts = [], renders = [], stoppedTracks = [], listeners = {};
  const ctx = { measureText: s => ({ width: s.length * 6 }), drawImage: () => renders.push('draw'), fillRect() {}, fillText: s => texts.push(s) };
  const canvas = { getContext: () => ctx, captureStream: () => ({ getTracks: () => [{ stop: () => stoppedTracks.push(true) }] }) };
  const doc = { hidden: false, createElement: () => canvas, addEventListener: (type, fn) => { listeners[type] = fn; }, removeEventListener: type => { delete listeners[type]; } };
  class Recorder {
    static isTypeSupported(type) { return type === 'video/webm;codecs=vp8'; }
    constructor() { this.events = {}; this.state = 'inactive'; }
    addEventListener(type, fn) { this.events[type] = fn; }
    start() { this.state = 'recording'; }
    stop() { this.state = 'inactive'; this.events.dataavailable?.({ data: new Blob(['webm']) }); this.events.stop?.(); }
  }
  const vals = [doc, Recorder, () => 5, () => {}];
  names.forEach((name, i) => Object.defineProperty(globalThis, name, { configurable: true, value: vals[i] }));
  let removed = false;
  const viewer = { scene: { canvas: { width: 390, height: 500 }, requestRender() {}, postRender: { addEventListener(fn) { fn(); return () => { removed = true; }; } } } };
  const renderer = { frame: { renderOnce: async () => {} } };
  try { await run({ viewer, renderer, doc, texts, renders, stoppedTracks, removed: () => removed }); }
  finally { names.forEach((name, i) => originals[i] ? Object.defineProperty(globalThis, name, originals[i]) : delete globalThis[name]); }
}

test('completed recording returns a blob with credits and releases capture resources', async () => {
  await withRecorder(async ({ viewer, renderer, texts, renders, stoppedTracks, removed }) => {
    const blob = await recordSequence({ viewer, renderer, credits: 'Natural Earth', playback: { play: async () => 'complete', stop() {} }, project, signal: new AbortController().signal });
    assert.equal(blob.type, 'video/webm;codecs=vp8'); assert.equal(blob.size, 4);
    assert.match(texts.join(' '), /Natural Earth/); assert.ok(renders.length);
    assert.equal(removed(), true); assert.deepEqual(stoppedTracks, [true]);
  });
});

test('cancellation during playback discards partial data and stops owned resources', async () => {
  await withRecorder(async ({ viewer, renderer, stoppedTracks, removed }) => {
    const controller = new AbortController(); let release;
    const playback = { play: () => new Promise(resolve => { release = resolve; setTimeout(() => controller.abort(), 5); }), stop: () => release?.('stopped') };
    await assert.rejects(recordSequence({ viewer, renderer, credits: 'source', playback, project, signal: controller.signal }), /أُلغي/);
    assert.equal(removed(), true); assert.deepEqual(stoppedTracks, [true]);
  });
});
