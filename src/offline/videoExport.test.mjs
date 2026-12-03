import test from 'node:test';
import assert from 'node:assert/strict';
import { videoSize, sequenceSeconds, supportedWebm, recordSequence, abortable, mountVideoExport } from './videoExport.js';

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
  const texts = [], renders = [], stoppedTracks = [], listeners = [], captureCalls = [];
  const ctx = { measureText: s => ({ width: s.length * 6 }), drawImage: () => renders.push('draw'), fillRect() {}, fillText: s => texts.push(s) };
  const canvas = { getContext: () => ctx, captureStream: () => (captureCalls.push(true), { getTracks: () => [{ stop: () => stoppedTracks.push(true) }] }) };
  const doc = { hidden: false, createElement: () => canvas, addEventListener: (type, fn) => { listeners[type] = fn; }, removeEventListener: type => { delete listeners[type]; } };
  let recorderInstance;
  class Recorder {
    static isTypeSupported(type) { return type === 'video/webm;codecs=vp8'; }
    constructor() { this.events = {}; this.state = 'inactive'; recorderInstance = this; }
    addEventListener(type, fn) { this.events[type] = fn; }
    start() { this.state = 'recording'; }
    stop() { this.state = 'inactive'; this.events.dataavailable?.({ data: new Blob(['webm']) }); this.events.stop?.(); }
  }
  const vals = [doc, Recorder, () => 5, () => {}];
  names.forEach((name, i) => Object.defineProperty(globalThis, name, { configurable: true, value: vals[i] }));
  let removed = false;
  const viewer = { scene: { canvas: { width: 390, height: 500 }, requestRender() {}, postRender: { addEventListener(fn) { fn(); return () => { removed = true; }; } } } };
  const renderer = { frame: { renderOnce: async () => {} } };
  try { await run({ viewer, renderer, doc, texts, renders, stoppedTracks, captureCalls, recorder: () => recorderInstance, removed: () => removed }); }
  finally { names.forEach((name, i) => originals[i] ? Object.defineProperty(globalThis, name, originals[i]) : delete globalThis[name]); }
}

test('completed recording returns a blob with credits and releases capture resources', async () => {
  await withRecorder(async ({ viewer, renderer, texts, renders, stoppedTracks, removed }) => {
    const blob = await recordSequence({ viewer, renderer, credits: 'Natural Earth', playback: { playSnapshot: async () => 'complete', stop() {} }, project, signal: new AbortController().signal });
    assert.equal(blob.type, 'video/webm;codecs=vp8'); assert.equal(blob.size, 4);
    assert.match(texts.join(' '), /Natural Earth/); assert.ok(renders.length);
    assert.equal(removed(), true); assert.deepEqual(stoppedTracks, [true]);
  });
});

test('cancellation during playback discards partial data and stops owned resources', async () => {
  await withRecorder(async ({ viewer, renderer, stoppedTracks, removed }) => {
    const controller = new AbortController(); let release;
    const playback = { playSnapshot: () => new Promise(resolve => { release = resolve; setTimeout(() => controller.abort(), 5); }), stop: () => release?.('stopped') };
    await assert.rejects(recordSequence({ viewer, renderer, credits: 'source', playback, project, signal: controller.signal }), /أُلغي/);
    assert.equal(removed(), true); assert.deepEqual(stoppedTracks, [true]);
  });
});

test('abortable settles promptly and ignores late resolve or rejection', async () => {
  let resolve;
  const controller = new AbortController();
  const pending = abortable(new Promise(r => { resolve = r; }), controller.signal);
  controller.abort();
  await assert.rejects(pending, /أُلغي/);
  resolve('late');
  await assert.rejects(abortable(Promise.resolve(), controller.signal), /أُلغي/);
});

test('cancel while waiting for first render never creates a capture stream and clears preview', async () => {
  await withRecorder(async ({ viewer, renderer, stoppedTracks, captureCalls, removed }) => {
    const controller = new AbortController(); let clear = 0, stops = 0;
    renderer.frame.renderOnce = () => new Promise(() => {});
    const pending = recordSequence({ viewer, renderer, credits: 'source', playback: { prepare() {}, clearPreview() { clear++; }, stop() { stops++; } }, project, signal: controller.signal });
    controller.abort();
    await assert.rejects(pending, /أُلغي/);
    assert.equal(captureCalls.length, 0); assert.equal(stoppedTracks.length, 0);
    assert.equal(clear, 1); assert.equal(stops, 1); assert.equal(removed(), true);
  });
});

test('first selected scene is rendered before stream creation and snapshot drives playback', async () => {
  await withRecorder(async ({ viewer, renderer, captureCalls }) => {
    const order = []; const scene = viewer.scene;
    const original = scene.postRender.addEventListener;
    scene.postRender.addEventListener = fn => original(() => { order.push('draw'); fn(); });
    renderer.frame.renderOnce = async () => { order.push('rendered'); };
    const playback = { prepare: shot => { assert.equal(shot.name, 'A'); order.push('prepare'); }, clearPreview() {}, stop() {},
      playSnapshot: async (shots, timing) => { assert.equal(shots, project.bookmarks); assert.equal(timing, project.timing); assert.equal(captureCalls.length, 1); return 'complete'; } };
    await recordSequence({ viewer, renderer, credits: 'source', playback, project, signal: new AbortController().signal });
    assert.ok(order.indexOf('prepare') < order.indexOf('rendered'));
  });
});

test('preparation is interrupted promptly by scene actions or project updates', async () => {
  const oldDoc = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const oldRecorder = Object.getOwnPropertyDescriptor(globalThis, 'MediaRecorder');
  const nodes = new Map(), docEvents = {};
  const get = id => { if (!nodes.has(id)) nodes.set(id, { events: {}, addEventListener(type, fn) { this.events[type] = fn; } }); return nodes.get(id); };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { hidden: false, getElementById: get, addEventListener(type, fn) { docEvents[type] = fn; }, removeEventListener(type) { delete docEvents[type]; } } });
  Object.defineProperty(globalThis, 'MediaRecorder', { configurable: true, value: { isTypeSupported: () => true } });
  let change, interrupt;
  const playback = { stop() { interrupt?.(); }, onInterrupt(fn) { interrupt = fn; return () => { interrupt = null; }; } };
  const store = { get: () => project, subscribe(fn) { change = fn; return () => { change = null; }; } };
  const renderer = { camera: { cancelFlight() {} }, whenSettled: () => new Promise(() => {}) };
  try {
    mountVideoExport(renderer, {}, '', playback, store);
    for (const interruptWith of [() => playback.stop(), () => change(), () => { document.hidden = true; docEvents.visibilitychange(); document.hidden = false; }]) {
      const pending = get('export-video').events.click();
      assert.equal(get('export-video').disabled, true);
      interruptWith(); await pending;
      assert.equal(get('export-video').disabled, false); assert.equal(get('cancel-video').hidden, true);
      assert.match(get('video-message').textContent, /أُلغي/);
      assert.equal(interrupt, null); assert.equal(change, null);
    }
  } finally {
    if (oldDoc) Object.defineProperty(globalThis, 'document', oldDoc); else delete globalThis.document;
    if (oldRecorder) Object.defineProperty(globalThis, 'MediaRecorder', oldRecorder); else delete globalThis.MediaRecorder;
  }
});

test('scene resize during playback stops capture and discards the file', async () => {
  await withRecorder(async ({ viewer, renderer, stoppedTracks, removed }) => {
    let postRender, release;
    viewer.scene.postRender.addEventListener = fn => { postRender = fn; return () => {}; };
    const playback = { prepare() {}, clearPreview() {},
      playSnapshot() { return new Promise(resolve => { release = resolve; viewer.scene.canvas.width++; postRender(); }); },
      stop() { release?.('stopped'); } };
    await assert.rejects(recordSequence({ viewer, renderer, credits: 'source', playback, project, signal: new AbortController().signal }), /حجم المشهد/);
    assert.deepEqual(stoppedTracks, [true]);
  });
});


test('cancelled old recording does not clear preview owned by a new playback', async () => {
  await withRecorder(async ({ viewer, renderer }) => {
    const controller = new AbortController(); let clear = 0, release;
    const playback = { playing: false, prepare() {}, clearPreview() { clear++; },
      playSnapshot() { return new Promise(resolve => { release = resolve; this.playing = true; setTimeout(() => controller.abort(), 5); }); },
      stop() { release?.('stopped'); this.playing = true; } };
    await assert.rejects(recordSequence({ viewer, renderer, credits: 'source', playback, project, signal: controller.signal }), /أُلغي/);
    assert.equal(clear, 0);
  });
});


test('unexpected encoder stop during playback rejects the partial recording', async () => {
  await withRecorder(async ({ viewer, renderer, recorder, stoppedTracks }) => {
    let release;
    const playback = { prepare() {}, clearPreview() {},
      playSnapshot() { return new Promise(resolve => { release = resolve; setTimeout(() => recorder().stop(), 5); }); },
      stop() { release?.('stopped'); } };
    await assert.rejects(recordSequence({ viewer, renderer, credits: 'source', playback, project, signal: new AbortController().signal }), /مبكرًا/);
    assert.deepEqual(stoppedTracks, [true]);
  });
});


test('cancelled recording does not clear a replacement single-shot preview', async () => {
  await withRecorder(async ({ viewer, renderer }) => {
    const controller = new AbortController(); let clear = 0, release;
    const playback = { playing: false, previewing: false, prepare() {}, clearPreview() { clear++; },
      playSnapshot() { return new Promise(resolve => { release = resolve; this.playing = true; setTimeout(() => controller.abort(), 5); }); },
      stop() { release?.('stopped'); this.playing = false; this.previewing = true; } };
    await assert.rejects(recordSequence({ viewer, renderer, credits: 'source', playback, project, signal: controller.signal }), /أُلغي/);
    assert.equal(clear, 0);
  });
});
