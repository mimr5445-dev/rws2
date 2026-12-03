import test from 'node:test';
import assert from 'node:assert/strict';
import { contentItem, parseContent, serializeContent, surfaceDistance, createContentDraft } from './sceneContent.js';
import { mountContentPanel } from './contentPanel.js';

const marker = { id: 'one', kind: 'marker', title: 'صنعاء', color: '#ffe39a', points: [{ lon: 44.2075, lat: 15.3694 }] };
test('scene content round-trip preserves normalized fields, not arbitrary input', () => {
  const normalized = contentItem({ ...marker, title: '  صنعاء  ', unsafe: true });
  assert.deepEqual(normalized, marker);
  assert.deepEqual(parseContent(serializeContent([marker])), [marker]);
  assert.deepEqual(parseContent(serializeContent([])), []);
});

test('content validation rejects unsafe IDs, styles, coordinates, duplicates and oversize input', () => {
  for (const patch of [{ id: '<script>' }, { title: '' }, { color: 'url(x)' }, { points: [{ lon: Infinity, lat: 0 }] }, { points: [] }, { kind: 'script' }])
    assert.throws(() => contentItem({ ...marker, ...patch }));
  assert.throws(() => serializeContent([marker, marker]));
  assert.throws(() => serializeContent(Array(101).fill(marker)));
  for (const text of ['{', 'null', '{"version":2}', 'x'.repeat(128001)]) assert.throws(() => parseContent(text));
});

test('WGS84 surface measurement matches known equatorial degree and handles dateline/zero', () => {
  const a = { lon: 0, lat: 0 }, b = { lon: 1, lat: 0 };
  assert.ok(Math.abs(surfaceDistance(a, b) - 111319.490793) < 0.001);
  assert.equal(surfaceDistance(a, a), 0);
  assert.ok(Math.abs(surfaceDistance({ lon: 179, lat: 0 }, { lon: -179, lat: 0 }) - 222638.981586) < 0.001);
  assert.throws(() => surfaceDistance(a, { lon: 180, lat: 0 }), /179/);
  assert.throws(() => surfaceDistance(a, { lon: 181, lat: 0 }));
});

test('draft needs two clicks for lines, resets after completion and never exports pending points', () => {
  const draft = createContentDraft();
  const metadata = { id: 'route', title: 'مسار', color: '#00ff00' };
  assert.equal(draft.click({ lon: 0, lat: 0 }, metadata), null);
  draft.setMode('route');
  assert.equal(draft.click({ lon: 0, lat: 0 }, metadata), null);
  assert.deepEqual(draft.start, { lon: 0, lat: 0 });
  const route = draft.click({ lon: 1, lat: 1 }, metadata);
  assert.equal(route.points.length, 2);
  assert.equal(draft.mode, 'select');
  assert.equal(draft.start, null);
  draft.setMode('measurement'); draft.click({ lon: 10, lat: 10 }, metadata);
  draft.setMode('select'); assert.equal(draft.start, null);
  assert.throws(() => draft.setMode('unsupported'));
});

class Element {
  constructor() { this.events = {}; this.children = []; this.value = ''; this.files = []; this.attributes = {}; }
  addEventListener(key, fn) { this.events[key] = fn; }
  setAttribute(key, value) { this.attributes[key] = value; }
  append(...children) { this.children.push(...children); }
  replaceChildren() { this.children = []; }
  focus() {}
  click() { return this.events.click?.(); }
}
async function fixture(run, blocked = false, projectStore) {
  const previousDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const elements = new Map(); let stored = null, stops = 0, drawn = [];
  const get = (id) => { if (!elements.has(id)) elements.set(id, new Element()); return elements.get(id); };
  get('content-color').value = '#ffe39a';
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { getElementById: get, createElement: () => new Element() } });
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: () => stored,
    setItem(_, text) { if (blocked) throw new Error('blocked'); stored = text; },
  } });
  try {
    const panel = mountContentPanel({ render(items, start, visible) { drawn = { items: JSON.parse(JSON.stringify(items)), start, visible }; } }, () => stops++, projectStore);
    await run({ panel, get, stored: () => stored, drawn: () => drawn, stops: () => stops });
  } finally {
    if (previousDocument) Object.defineProperty(globalThis, 'document', previousDocument); else delete globalThis.document;
    if (previousStorage) Object.defineProperty(globalThis, 'localStorage', previousStorage); else delete globalThis.localStorage;
  }
}

test('content panel adds, edits, toggles visibility and deletes without touching geographic base', async () => {
  await fixture(async ({ panel, get, stored, drawn, stops }) => {
    get('content-title').value = 'علامتي'; get('add-marker').click();
    assert.equal(stops(), 1);
    assert.equal(panel.handleClick(null), true);
    assert.equal(panel.handleClick({ lon: 44, lat: 15 }), true);
    assert.equal(parseContent(stored())[0].title, 'علامتي');
    assert.equal(panel.handleClick({ lon: 0, lat: 0 }), false);
    get('content-list').children[0].children[1].click();
    get('content-title').value = 'تعديل'; get('content-color').value = '#00ff00';
    get('update-content').click();
    assert.equal(parseContent(stored())[0].title, 'تعديل');
    assert.equal(parseContent(stored())[0].color, '#00ff00');
    get('toggle-content').click(); assert.equal(drawn().visible, false);
    get('content-list').children[0].children[2].click();
    assert.deepEqual(parseContent(stored()), []);
  });
});

test('two-point measurement persists only after completion and cancel clears transient start', async () => {
  await fixture(async ({ panel, get, stored, drawn }) => {
    get('add-measurement').click();
    panel.handleClick({ lon: 0, lat: 0 });
    assert.equal(stored(), null);
    assert.deepEqual(drawn().start, { lon: 0, lat: 0 });
    panel.handleClick({ lon: 1, lat: 0 });
    assert.equal(parseContent(stored())[0].kind, 'measurement');
    get('add-route').click(); panel.handleClick({ lon: 0, lat: 0 });
    get('cancel-content').click(); assert.equal(drawn().start, null);
  });
});

test('import appends rekeyed content and rejects invalid files without data loss', async () => {
  await fixture(async ({ get, stored }) => {
    const file = get('content-file');
    file.files = [{ size: 100, text: async () => serializeContent([marker]) }];
    await file.events.change();
    assert.equal(parseContent(stored()).length, 1);
    file.files = [{ size: 100, text: async () => serializeContent([marker]) }];
    await file.events.change();
    const items = parseContent(stored());
    assert.equal(items.length, 2); assert.notEqual(items[0].id, items[1].id);
    file.files = [{ size: 100, text: async () => '{' }];
    await file.events.change(); assert.equal(parseContent(stored()).length, 2);
    file.files = [{ size: 128001, text: async () => { throw new Error('must not read'); } }];
    await file.events.change(); assert.equal(parseContent(stored()).length, 2);
  });
});

test('blocked storage keeps content usable and warns to export', async () => {
  await fixture(async ({ panel, get, drawn }) => {
    get('add-marker').click(); panel.handleClick({ lon: 44, lat: 15 });
    assert.equal(drawn().items.length, 1);
    assert.match(get('content-message').textContent, /تعذّر الحفظ الدائم/);
  }, true);
});

test('directional arrows and circular areas validate, round-trip, and remain two-click drafts', () => {
  const arrow = { ...marker, id: 'arrow', kind: 'arrow', points: [{ lon: 179, lat: 0 }, { lon: -179, lat: 0 }] };
  const circle = { ...marker, id: 'circle', kind: 'circle', points: [{ lon: 44, lat: 15 }, { lon: 45, lat: 15 }] };
  assert.deepEqual(parseContent(serializeContent([arrow, circle])), [arrow, circle]);
  assert.throws(() => contentItem({ ...arrow, points: [arrow.points[0], arrow.points[0]] }), /مختلفتين/);
  assert.throws(() => contentItem({ ...circle, points: [circle.points[0], circle.points[0]] }), /100 متر/);
  assert.throws(() => contentItem({ ...circle, points: [{ lon: 0, lat: 0 }, { lon: 11, lat: 0 }] }), /1000 كم/);
  const draft = createContentDraft();
  for (const item of [arrow, circle]) {
    draft.setMode(item.kind);
    assert.equal(draft.click(item.points[0], item), null);
    assert.deepEqual(draft.click(item.points[1], item), item);
    assert.equal(draft.mode, 'select');
  }
});

test('invalid circle edge leaves its center draft for correction', () => {
  const draft = createContentDraft(), meta = { id: 'x', title: 'نطاق', color: '#ffffff' };
  draft.setMode('circle'); draft.click({ lon: 0, lat: 0 }, meta);
  assert.throws(() => draft.click({ lon: 0, lat: 0 }, meta));
  assert.deepEqual(draft.start, { lon: 0, lat: 0 });
  assert.equal(draft.click({ lon: 1, lat: 0 }, meta).kind, 'circle');
});

test('new tools create and persist valid two-point items in the panel', async () => {
  await fixture(async ({ panel, get, stored, drawn }) => {
    get('add-arrow').click(); panel.handleClick({ lon: 44, lat: 15 }); panel.handleClick({ lon: 45, lat: 15 });
    get('add-circle').click(); panel.handleClick({ lon: 44, lat: 15 }); panel.handleClick({ lon: 45, lat: 15 });
    assert.deepEqual(parseContent(stored()).map(i => i.kind), ['arrow', 'circle']);
    assert.equal(drawn().items.length, 2);
    assert.match(get('content-list').children[1].children[0].textContent, /نصف القطر/);
  });
});


test('pending content import is ignored after a project replacement', async () => {
  const { createProjectStore, emptyProject } = await import('./projectStore.js');
  const store = createProjectStore({ getItem: () => null, setItem() {} }); let release;
  await fixture(async ({ get }) => {
    const upload = get('content-file');
    upload.files = [{ size: 100, text: () => new Promise(resolve => { release = resolve; }) }];
    const pending = upload.events.change();
    store.replace({ ...emptyProject(), name: 'replacement' });
    release(serializeContent([marker])); await pending;
    assert.equal(store.get().name, 'replacement'); assert.deepEqual(store.get().items, []);
  }, false, store);
});

test('3D vehicle content persists as one geographic point and draft completes in one click', () => {
  const value = { id: 'tank-1', kind: 'vehicle', title: 'Tank', color: '#ffffff', points: [{ lon: 44, lat: 15 }] };
  assert.deepEqual(parseContent(serializeContent([value])), [value]);
  const draft = createContentDraft(); draft.setMode('vehicle');
  assert.deepEqual(draft.click(value.points[0], value), value);
  assert.equal(draft.mode, 'select');
  assert.throws(() => contentItem({ ...value, points: [] }));
});
