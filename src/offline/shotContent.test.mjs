import test from 'node:test';
import assert from 'node:assert/strict';
import { itemsForShot } from './contentPanel.js';

test('playback filtering supports all, selected and none without mutating content', () => {
  const items = [{ id: 'a' }, { id: 'b' }];
  assert.deepEqual(itemsForShot(items, null), items);
  assert.deepEqual(itemsForShot(items, new Set(['b'])), [items[1]]);
  assert.deepEqual(itemsForShot(items, new Set()), []);
  assert.equal(items.length, 2);
});

import { mountContentPanel } from './contentPanel.js';
import { createProjectStore, emptyProject } from './projectStore.js';
class Element {
  constructor() { this.events = {}; this.children = []; this.value = ''; }
  addEventListener(type, fn) { this.events[type] = fn; }
  setAttribute() {}
  replaceChildren(...children) { this.children = children; }
  append(...children) { this.children.push(...children); }
  focus() {}
}
test('preview applies selection temporarily and deletion prunes shot references atomically', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const nodes = new Map();
  const get = id => { if (!nodes.has(id)) nodes.set(id, new Element()); return nodes.get(id); };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { getElementById: get, createElement: () => new Element() } });
  const item = id => ({ id, kind: 'marker', title: id, color: '#ffffff', points: [{ lon: 1, lat: 1 }] });
  const shot = { name: 'shot', lon: 0, lat: 0, height: 1, heading: 0, pitch: 0, roll: 0, contentIds: ['a', 'b'] };
  const store = createProjectStore({ getItem: () => null, setItem() {} });
  store.replace({ ...emptyProject(), items: [item('a'), item('b')], bookmarks: [shot] });
  let shown, stops = 0;
  try {
    const panel = mountContentPanel({ render(items) { shown = items.map(i => i.id); } }, () => stops++, store);
    panel.previewShot({ contentIds: ['b'] }); assert.deepEqual(shown, ['b']);
    panel.previewShot({ contentIds: [] }); assert.deepEqual(shown, []);
    panel.previewShot({}); assert.deepEqual(shown, ['a', 'b']);
    panel.previewShot({ contentIds: ['a'] }); panel.clearPreview(); assert.deepEqual(shown, ['a', 'b']);
    get('content-list').children[0].children[2].events.click();
    assert.equal(stops, 1);
    assert.deepEqual(store.get().bookmarks[0].contentIds, ['b']);
    assert.deepEqual(store.get().items.map(i => i.id), ['b']);
  } finally {
    if (original) Object.defineProperty(globalThis, 'document', original); else delete globalThis.document;
  }
});
