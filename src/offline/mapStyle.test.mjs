import test from 'node:test';
import assert from 'node:assert/strict';
import { reliefAvailable, mountMapStyle } from './mapStyle.js';
import { createProjectStore, emptyProject } from './projectStore.js';

test('relief probe uses only local JPEG and handles missing or malformed resources', async () => {
  let url, method;
  const ok = async (u, options) => { url = u; method = options.method; return { ok: true, headers: new Headers({ 'content-type': 'image/jpeg' }) }; };
  assert.equal(await reliefAvailable(ok), true);
  assert.equal(url, '/cesium/Assets/Textures/NaturalEarthII/0/0/0.jpg'); assert.equal(method, 'HEAD');
  assert.equal(await reliefAvailable(async () => ({ ok: false, headers: new Headers() })), false);
  assert.equal(await reliefAvailable(async () => ({ ok: true, headers: new Headers({ 'content-type': 'text/html' }) })), false);
  assert.equal(await reliefAvailable(async () => { throw new Error('offline'); }), false);
  let aborted = false;
  assert.equal(await reliefAvailable((_, { signal }) => { signal.addEventListener('abort', () => { aborted = true; }); return new Promise(() => {}); }, 5), false);
  assert.equal(aborted, true);
});

test('style controls persist and restore project style; missing tiles fall back without overwriting preference', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'document'); const nodes = new Map();
  const get = id => { if (!nodes.has(id)) nodes.set(id, { events: {}, attributes: {}, addEventListener(k, fn) { this.events[k] = fn; }, setAttribute(k, v) { this.attributes[k] = v; } }); return nodes.get(id); };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { getElementById: get } });
  const store = createProjectStore({ getItem: () => null, setItem() {} }); let error, stops = 0;
  const relief = { on(name, fn) { assert.equal(name, 'tileError'); error = fn; } }, borders = {}, political = {};
  try {
    mountMapStyle(store, { relief, borders, political }, () => stops++, true);
    assert.equal(relief.show, true); assert.equal(political.show, false);
    get('map-political').events.click(); assert.equal(store.get().mapStyle, 'political');
    assert.equal(relief.show, false); assert.equal(political.show, true);
    store.replace({ ...emptyProject(), mapStyle: 'natural' }); assert.equal(relief.show, true);
    error(); assert.equal(stops, 2); assert.equal(relief.show, false); assert.equal(political.show, true);
    assert.equal(store.get().mapStyle, 'natural'); assert.equal(get('map-natural').disabled, true);
    assert.match(get('map-style-message').textContent, /غير متاحة/);
  } finally { if (original) Object.defineProperty(globalThis, 'document', original); else delete globalThis.document; }
});

test('unavailable raster starts in political fallback without creating a raster layer', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'document'); const nodes = new Map();
  const get = id => { if (!nodes.has(id)) nodes.set(id, { addEventListener() {}, setAttribute() {} }); return nodes.get(id); };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { getElementById: get } });
  try {
    const store = createProjectStore({ getItem: () => null, setItem() {} }), political = {};
    mountMapStyle(store, { political }, () => {}, false);
    assert.equal(political.show, true); assert.equal(get('map-natural').disabled, true);
    assert.equal(store.get().mapStyle, 'natural');
  } finally { if (original) Object.defineProperty(globalThis, 'document', original); else delete globalThis.document; }
});
