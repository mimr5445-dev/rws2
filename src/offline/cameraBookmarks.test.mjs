import test from 'node:test';
import assert from 'node:assert/strict';
import { cameraBookmark, parseBookmarks, serializeBookmarks, bookmarkFlight } from './cameraBookmarks.js';
import { mountBookmarkPanel } from './bookmarkPanel.js';

const pose = { lon: 44.2, lat: 15.3, height: 5400000, heading: 0.12, pitch: -0.72, roll: 0 };

test('camera bookmarks round-trip positions and orientation without renderer internals', () => {
  const bookmark = cameraBookmark('  صنعاء  ', { ...pose, position: { x: 1 }, unsafe: true });
  assert.deepEqual(bookmark, { name: 'صنعاء', ...pose });
  assert.deepEqual(parseBookmarks(serializeBookmarks([bookmark])), [bookmark]);
  assert.deepEqual(bookmarkFlight(bookmark), {
    destination: { lon: pose.lon, lat: pose.lat, height: pose.height },
    options: { durationS: 1.5, orientation: { heading: pose.heading, pitch: pose.pitch, roll: pose.roll } },
  });
});

test('invalid bookmarks fail before storage or flight', () => {
  for (const patch of [{ lon: NaN }, { lat: 91 }, { height: -1 }, { height: Infinity }, { pitch: '0' }, { roll: 100 }])
    assert.throws(() => cameraBookmark('x', { ...pose, ...patch }));
  for (const name of ['', ' ', 'x'.repeat(81), null]) assert.throws(() => cameraBookmark(name, pose));
  assert.throws(() => bookmarkFlight({ name: 'x', ...pose, lat: 100 }));
});

test('import validates version, collection size, byte size and null entries', () => {
  assert.throws(() => parseBookmarks('{'));
  assert.throws(() => parseBookmarks(' '.repeat(64001)));
  for (const doc of [null, [], { version: 2, bookmarks: [] }, { format: 'rws2-camera-bookmarks', version: 1, bookmarks: [null] }])
    assert.throws(() => parseBookmarks(JSON.stringify(doc)));
  const b = cameraBookmark('x', pose);
  assert.throws(() => serializeBookmarks(Array(21).fill(b)));
  assert.deepEqual(parseBookmarks(serializeBookmarks([])), []);
  const raw = JSON.parse(serializeBookmarks([b]));
  raw.bookmarks[0].__proto__ = { unexpected: true };
  assert.equal(Object.hasOwn(parseBookmarks(JSON.stringify(raw))[0], 'unexpected'), false);
});

class Element {
  constructor() { this.listeners = {}; this.children = []; this.value = ''; this.files = []; }
  addEventListener(event, callback) { this.listeners[event] = callback; }
  append(...children) { this.children.push(...children); }
  replaceChildren() { this.children = []; }
  setAttribute() {}
  focus() {}
  click() { return this.listeners.click?.(); }
}

// Tiny UI fixture: exercises state/storage/event wiring without claiming a browser render.
async function withPanel(storage, run, options = {}) {
  const elements = new Map();
  const oldDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const oldStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const document = {
    getElementById(id) { if (!elements.has(id)) elements.set(id, new Element()); return elements.get(id); },
    createElement() { return new Element(); },
  };
  Object.defineProperty(globalThis, 'document', { value: document, configurable: true });
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  const flights = [];
  try {
    const panel = mountBookmarkPanel({ pose: () => options.pose ?? pose, flyTo(...args) { flights.push(args); return { done: Promise.resolve('complete'), cancel() {} }; } }, options);
    await run((id) => document.getElementById(id), flights, panel);
  } finally {
    if (oldDocument) Object.defineProperty(globalThis, 'document', oldDocument); else delete globalThis.document;
    if (oldStorage) Object.defineProperty(globalThis, 'localStorage', oldStorage); else delete globalThis.localStorage;
  }
}

test('panel saves, restores, flies to and deletes bookmarks', async () => {
  let stored = null;
  const storage = { getItem: () => stored, setItem: (_, value) => { stored = value; } };
  await withPanel(storage, async (get, flights) => {
    get('bookmark-name').value = 'صنعاء';
    get('save-bookmark').click();
    assert.equal(parseBookmarks(stored)[0].name, 'صنعاء');
    assert.equal(get('bookmark-list').children.length, 1);
    get('bookmark-list').children[0].children[0].click();
    assert.equal(flights[0][0].lon, pose.lon);
  });
  await withPanel(storage, async (get) => {
    assert.equal(get('bookmark-list').children.length, 1);
    get('bookmark-list').children[0].children.find(button => button.textContent === 'حذف').click();
    assert.deepEqual(parseBookmarks(stored), []);
  });
});

test('panel import appends valid files and rejects invalid files without losing shots', async () => {
  let stored = serializeBookmarks([cameraBookmark('الأولى', pose)]);
  await withPanel({ getItem: () => stored, setItem: (_, value) => { stored = value; } }, async (get) => {
    const file = get('bookmark-file');
    file.files = [{ size: 100, text: async () => serializeBookmarks([cameraBookmark('الثانية', pose)]) }];
    await file.listeners.change();
    assert.equal(parseBookmarks(stored).length, 2);
    file.files = [{ size: 100, text: async () => '{' }];
    await file.listeners.change();
    assert.equal(parseBookmarks(stored).length, 2);
    file.files = [{ size: 64001, text: async () => { throw new Error('must not read'); } }];
    await file.listeners.change();
    assert.equal(parseBookmarks(stored).length, 2);
  });
});

test('blocked storage leaves in-memory bookmarks usable with an explicit warning', async () => {
  await withPanel({ getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }, async (get) => {
    get('bookmark-name').value = 'لقطة';
    get('save-bookmark').click();
    assert.equal(get('bookmark-list').children.length, 1);
    assert.match(get('bookmark-message').textContent, /الذاكرة فقط/);
  });
});


test('panel renames and reorders shots without changing saved camera poses', async () => {
  let stored = serializeBookmarks([cameraBookmark('أ', pose), cameraBookmark('ب', { ...pose, lon: 50 })]);
  await withPanel({ getItem: () => stored, setItem: (_, value) => { stored = value; } }, async (get) => {
    get('bookmark-list').children[0].children.find(button => button.textContent === 'تعديل').click();
    get('bookmark-name').value = 'الاسم الجديد';
    get('save-bookmark').click();
    assert.equal(parseBookmarks(stored)[0].name, 'الاسم الجديد');
    assert.equal(parseBookmarks(stored)[0].lon, pose.lon);
    get('bookmark-list').children[0].children.find(button => button.textContent === '↓').click();
    assert.deepEqual(parseBookmarks(stored).map((b) => b.name), ['ب', 'الاسم الجديد']);
    get('bookmark-list').children[1].children.find(button => button.textContent === '↑').click();
    assert.deepEqual(parseBookmarks(stored).map((b) => b.name), ['الاسم الجديد', 'ب']);
  });
});

test('panel plays saved shots and restores editing controls on completion', async () => {
  const stored = serializeBookmarks([cameraBookmark('أ', pose), cameraBookmark('ب', pose)]);
  await withPanel({ getItem: () => stored, setItem() {} }, async (get, flights) => {
    get('sequence-duration').value = '3';
    get('sequence-hold').value = '0';
    const playing = get('play-bookmarks').click();
    assert.equal(get('import-bookmarks').disabled, true);
    assert.equal(get('stop-bookmarks').disabled, false);
    await playing;
    assert.equal(flights.length, 2);
    assert.equal(flights[0][1].durationS, 3);
    assert.equal(get('import-bookmarks').disabled, false);
  });
});


test('panel duplicates and explicitly replaces camera pose without altering the original shot', async () => {
  let stored = serializeBookmarks([cameraBookmark('أ', pose)]);
  await withPanel({ getItem: () => stored, setItem: (_, value) => { stored = value; } }, async get => {
    get('bookmark-list').children[0].children.find(button => button.textContent === 'نسخ').click();
    assert.deepEqual(parseBookmarks(stored).map(s => s.name), ['أ', 'أ نسخة']);
    get('bookmark-list').children[1].children.find(button => button.textContent === 'تعديل').click();
    get('shot-update-pose').checked = true;
    get('save-bookmark').click();
    assert.equal(parseBookmarks(stored)[0].lon, pose.lon);
    assert.equal(parseBookmarks(stored)[1].lon, 70);
  }, { pose: { ...pose, lon: 70 } });
});

test('shot preview can be retained for still capture and is explicitly cleared on stop', async () => {
  const stored = serializeBookmarks([cameraBookmark('أ', pose)]); let shot, cleared = 0;
  await withPanel({ getItem: () => stored, setItem() {} }, async (get, flights, panel) => {
    get('bookmark-list').children[0].children.find(button => button.textContent === 'معاينة').click();
    assert.equal(shot.name, 'أ'); assert.equal(flights.length, 1);
    assert.equal(get('finish-shot-preview').hidden, false);
    panel.stop({ keepPreview: true }); assert.equal(cleared, 0);
    get('finish-shot-preview').click(); assert.equal(cleared, 1);
    assert.equal(get('finish-shot-preview').hidden, true);
  }, { onShot: value => { shot = value; }, onPlaybackEnd: () => { cleared++; } });
});

test('a pending legacy import cannot append to a replaced project', async () => {
  const { createProjectStore, emptyProject } = await import('./projectStore.js');
  const storage = { getItem: () => null, setItem() {} };
  const projectStore = createProjectStore(storage); let release;
  await withPanel(storage, async get => {
    const upload = get('bookmark-file');
    upload.files = [{ size: 100, text: () => new Promise(resolve => { release = resolve; }) }];
    const pending = upload.listeners.change();
    projectStore.replace({ ...emptyProject(), name: 'replacement' });
    release(serializeBookmarks([cameraBookmark('old async', pose)])); await pending;
    assert.equal(projectStore.get().name, 'replacement');
    assert.deepEqual(projectStore.get().bookmarks, []);
  }, { projectStore });
});
