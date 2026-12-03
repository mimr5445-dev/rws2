import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { mountToolsPanel } from './toolsPanel.js';

test('tools open explicitly, close with X/Escape and restore focus', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const nodes = new Map();
  const listeners = {};
  const document = {
    addEventListener(type, fn) { listeners[type] = fn; },
    getElementById(id) {
      if (!nodes.has(id)) nodes.set(id, {
        hidden: id === 'tools-panel', events: {}, attributes: {}, focused: false,
        setAttribute(k, v) { this.attributes[k] = v; },
        addEventListener(k, v) { this.events[k] = v; },
        focus() { this.focused = true; },
      });
      return nodes.get(id);
    },
  };
  Object.defineProperty(globalThis, 'document', { value: document, configurable: true });
  try {
    const tools = mountToolsPanel();
    const panel = document.getElementById('tools-panel');
    const toggle = document.getElementById('tools-toggle');
    const close = document.getElementById('tools-close');
    assert.equal(panel.hidden, true);
    toggle.events.click();
    assert.equal(panel.hidden, false);
    assert.equal(toggle.hidden, true);
    assert.equal(toggle.attributes['aria-expanded'], 'true');
    assert.equal(close.focused, true);
    close.events.click();
    assert.equal(panel.hidden, true);
    assert.equal(toggle.focused, true);
    tools.open();
    let prevented = false;
    listeners.keydown({ key: 'Escape', preventDefault() { prevented = true; } });
    assert.equal(prevented, true);
    assert.equal(panel.hidden, true);
    assert.equal(toggle.attributes['aria-expanded'], 'false');
  } finally {
    if (previous) Object.defineProperty(globalThis, 'document', previous); else delete globalThis.document;
  }
});

test('mobile tools reserve a separate grid row and diagnostic banner is removed', async () => {
  const html = await readFile(new URL('../../index.html', import.meta.url), 'utf8');
  const main = await readFile(new URL('../browser-main.js', import.meta.url), 'utf8');
  assert.match(html, /grid-template-rows: minmax\(0, 1fr\) auto/);
  assert.match(html, /id="tools-panel"[^>]*hidden/);
  assert.match(html, /max-height: 42dvh/);
  assert.match(html, /id="status"[^>]*hidden/);
  assert.doesNotMatch(html, /id="topbar"|241 local|EARTH STAGE \/ 0.1.0/);
  assert.doesNotMatch(main, /local country geometries ·|Drag to rotate ·/);
  assert.match(main, /toolsPanel\.observeScene\(viewer\)/);
  const styles = html.match(/#tools-panel \{([^}]+)\}/)[1];
  assert.doesNotMatch(styles, /position:\s*(absolute|fixed)/);
});
