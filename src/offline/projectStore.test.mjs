import test from 'node:test';
import assert from 'node:assert/strict';
import { BOOKMARK_KEY, serializeBookmarks } from './cameraBookmarks.js';
import { CONTENT_KEY, serializeContent } from './sceneContent.js';
import { PROJECT_KEY, emptyProject, parseProject, serializeProject, createProjectStore } from './projectStore.js';
import { projectSummary, mountProjectPanel } from './projectPanel.js';

const shot = { name: 'صنعاء', lon: 44, lat: 15, height: 5000000, heading: 0, pitch: -1, roll: 0, durationS: 3, holdS: 0 };
const item = { id: 'one', kind: 'marker', title: 'عنوان', color: '#ffe39a', points: [{ lon: 44, lat: 15 }] };
const project = () => ({ ...emptyProject(), name: 'مشروعي', bookmarks: [shot], items: [item], contentVisible: false });
function storage() {
  const values = new Map(); const writes = [];
  return { values, writes, getItem: (key) => values.get(key) ?? null, setItem(key, value) { writes.push(key); values.set(key, value); } };
}

test('project round-trip unifies named timed shots, content, defaults and visibility', () => {
  assert.deepEqual(parseProject(serializeProject(project())), project());
  assert.match(projectSummary(project()), /3\.0 ث/);
  assert.match(projectSummary({ ...project(), bookmarks: [{ ...shot, durationS: undefined, holdS: undefined }] }), /4\.0 ث/);
});

test('project validation rejects all malformed sections before replacement', () => {
  for (const patch of [{ version: 2 }, { name: '' }, { contentVisible: 'yes' }, { timing: { durationS: 0, holdS: 2 } }, { bookmarks: [{ ...shot, holdS: -1 }] }, { items: [item, item] }])
    assert.throws(() => serializeProject({ ...project(), ...patch }));
  for (const raw of ['null', '{', 'x'.repeat(256001)]) assert.throws(() => parseProject(raw));
});

test('legacy sections migrate in memory without altering or deleting either old key', () => {
  const disk = storage();
  disk.values.set(BOOKMARK_KEY, serializeBookmarks([shot])); disk.values.set(CONTENT_KEY, serializeContent([item]));
  const store = createProjectStore(disk);
  assert.equal(store.get().bookmarks.length, 1); assert.equal(store.get().items.length, 1);
  assert.deepEqual(disk.writes, []);
  store.update({ name: 'موحّد' });
  assert.deepEqual(disk.writes, [PROJECT_KEY]);
  assert.ok(disk.values.has(BOOKMARK_KEY)); assert.ok(disk.values.has(CONTENT_KEY));
  const restored = createProjectStore(disk);
  assert.equal(restored.get().name, 'موحّد');
});

test('canonical key wins over legacy, invalid replacement is atomic and snapshots are isolated', () => {
  const disk = storage(); disk.values.set(PROJECT_KEY, serializeProject(project()));
  disk.values.set(BOOKMARK_KEY, serializeBookmarks([]));
  const store = createProjectStore(disk), initial = store.get();
  const copy = store.get(); copy.bookmarks[0].name = 'external mutation';
  assert.equal(store.get().bookmarks[0].name, shot.name);
  assert.throws(() => store.replace({ ...project(), items: [null] }));
  assert.deepEqual(store.get(), initial); assert.deepEqual(disk.writes, []);
  store.update({ timing: { durationS: 4, holdS: 3 } });
  assert.equal(parseProject(disk.values.get(PROJECT_KEY)).items[0].title, item.title);
});

test('blocked storage keeps canonical state in memory; corrupted canonical does not overwrite raw data', () => {
  const raw = '{invalid';
  const store = createProjectStore({ getItem: () => raw, setItem() { throw new Error('blocked'); } });
  assert.equal(store.warnings.length, 1);
  assert.equal(store.replace(project()), false);
  assert.deepEqual(store.get(), project());
});

class Element {
  constructor() { this.events = {}; this.value = ''; this.files = []; this.hidden = false; }
  addEventListener(type, fn) { this.events[type] = fn; }
  click() { return this.events.click?.(); }
}
async function withPanel(run) {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const nodes = new Map(), disk = storage(); let stops = 0;
  const get = (id) => { if (!nodes.has(id)) nodes.set(id, new Element()); return nodes.get(id); };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { getElementById: get } });
  const store = createProjectStore(disk);
  store.replace(project());
  try { mountProjectPanel(store, () => stops++); await run({ get, store, disk, stops: () => stops }); }
  finally { if (old) Object.defineProperty(globalThis, 'document', old); else delete globalThis.document; }
}

test('project import previews before replacing, cancel preserves work and undo restores all sections', async () => {
  await withPanel(async ({ get, store, stops }) => {
    const incoming = { ...emptyProject(), name: 'مستورد' };
    const upload = get('project-file');
    upload.files = [{ size: 100, text: async () => serializeProject(incoming) }];
    await upload.events.change();
    assert.equal(store.get().name, 'مشروعي'); assert.equal(stops(), 0);
    assert.equal(get('project-confirmation').hidden, false);
    get('cancel-project-import').click(); assert.equal(store.get().items.length, 1);
    upload.files = [{ size: 100, text: async () => serializeProject(incoming) }]; await upload.events.change();
    get('confirm-project-import').click(); assert.deepEqual(store.get(), incoming); assert.equal(stops(), 1);
    get('undo-project-import').click(); assert.deepEqual(store.get(), project()); assert.equal(stops(), 2);
  });
});

test('invalid and racing project file reads cannot replace or revive an old preview', async () => {
  await withPanel(async ({ get, store }) => {
    const upload = get('project-file');
    let finish;
    upload.files = [{ size: 100, text: () => new Promise((resolve) => { finish = resolve; }) }];
    const reading = upload.events.change();
    get('new-project').click();
    finish(serializeProject({ ...emptyProject(), name: 'stale' })); await reading;
    get('confirm-project-import').click(); assert.equal(store.get().name, 'مشروع جديد');
    upload.files = [{ size: 100, text: async () => '{' }]; await upload.events.change();
    get('confirm-project-import').click(); assert.equal(store.get().name, 'مشروع جديد');
  });
});


test('shot content subsets round-trip; legacy shots use all content; invalid references fail atomically', () => {
  const custom = { ...project(), bookmarks: [{ ...shot, contentIds: ['one'] }, { ...shot, name: 'empty', contentIds: [] }, shot] };
  assert.deepEqual(parseProject(serializeProject(custom)), custom);
  const store = createProjectStore(storage()); store.replace(custom);
  for (const contentIds of [['missing'], ['one', 'one'], ['invalid id'], 'one']) {
    assert.throws(() => store.replace({ ...custom, bookmarks: [{ ...shot, contentIds }] }));
    assert.deepEqual(store.get(), custom);
  }
  assert.deepEqual(store.get().bookmarks[1].contentIds, []);
  assert.equal(store.get().bookmarks[2].contentIds, undefined);
});

test('combined project validates new arrow and circle geometry and linked shot references', () => {
  const arrow = { ...item, id: 'arrow', kind: 'arrow', points: [{ lon: 44, lat: 15 }, { lon: 45, lat: 15 }] };
  const circle = { ...item, id: 'circle', kind: 'circle', points: [{ lon: 44, lat: 15 }, { lon: 45, lat: 15 }] };
  const next = { ...project(), items: [item, arrow, circle], bookmarks: [{ ...shot, contentIds: ['arrow', 'circle'] }] };
  const store = createProjectStore(storage()); store.replace(next);
  assert.deepEqual(parseProject(serializeProject(store.get())), next);
  assert.throws(() => store.replace({ ...next, items: [item, arrow, { ...circle, points: [circle.points[0], circle.points[0]] }] }));
  assert.deepEqual(store.get(), next);
});


test('project map style defaults for old files, round-trips and rejects invalid values atomically', () => {
  const old = project(); delete old.mapStyle;
  assert.equal(parseProject(JSON.stringify(old)).mapStyle, 'natural');
  const store = createProjectStore(storage()); store.replace({ ...project(), mapStyle: 'political' });
  assert.equal(parseProject(serializeProject(store.get())).mapStyle, 'political');
  assert.throws(() => store.update({ mapStyle: null }));
  assert.throws(() => store.update({ mapStyle: 'unknown' }));
  assert.equal(store.get().mapStyle, 'political');
});
