import test from 'node:test';
import assert from 'node:assert/strict';
import { exportSize, scenePng, mountStillExport } from './stillExport.js';

test('still export bounds size and avoids upscaling', () => {
  assert.deepEqual(exportSize(390, 500), { width: 390, height: 500 });
  const size = exportSize(10000, 8000);
  assert.ok(size.width <= 4096 && size.height <= 4096 && size.width * size.height <= 8000000);
  assert.throws(() => exportSize(0, 1));
  assert.throws(() => exportSize(NaN, 1));
});

test('PNG composition draws only scene canvas with attribution footer and wraps credits', async () => {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const calls = [], text = [];
  const ctx = { measureText: (line) => ({ width: line.length * 7 }), drawImage(...args) { calls.push(args); }, fillRect() {}, fillText(line) { text.push(line); } };
  const blob = new Blob(['PNG'], { type: 'image/png' });
  const canvas = { getContext: () => ctx, toBlob(callback, type) { assert.equal(type, 'image/png'); callback(blob); } };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement: () => canvas } });
  try {
    const source = { width: 390, height: 500 };
    assert.equal(await scenePng(source, 'Natural Earth world-atlas'), blob);
    assert.equal(calls[0][0], source);
    assert.equal(canvas.width, 390);
    assert.ok(canvas.height > 500);
    assert.match(text.join(' '), /Natural Earth world-atlas/);
    assert.match(text.join(' '), /no elevation/);
  } finally {
    if (old) Object.defineProperty(globalThis, 'document', old); else delete globalThis.document;
  }
});

test('unsettled export refuses download and restores its button', async () => {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const elements = { 'export-png': { addEventListener(_, fn) { this.click = fn; } }, 'export-message': {} };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { getElementById: (id) => elements[id] } });
  let stopped = false, cancelled = false;
  try {
    mountStillExport({ camera: { cancelFlight() { cancelled = true; } }, whenSettled: async () => ({ state: 'timeout' }) }, {}, '', () => { stopped = true; });
    await elements['export-png'].click();
    assert.equal(elements['export-png'].disabled, false);
    assert.equal(stopped && cancelled, true);
    assert.match(elements['export-message'].textContent, /تعذّر التصدير/);
  } finally {
    if (old) Object.defineProperty(globalThis, 'document', old); else delete globalThis.document;
  }
});
