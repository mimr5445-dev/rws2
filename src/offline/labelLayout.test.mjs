import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutLabels } from './labelLayout.js';

test('nearby labels are stacked and shifted into the viewport without changing their anchors', () => {
  const items = [{ id: 'a', x: 200, y: 200, textWidth: 100 }, { id: 'b', x: 200, y: 202, textWidth: 100 }, { id: 'edge', x: 5, y: 50, textWidth: 100 }];
  const layout = layoutLabels(items, 390, 490);
  assert.notEqual(layout.get('a').y, layout.get('b').y);
  assert.ok(Math.abs((items[0].y + layout.get('a').y) - (items[1].y + layout.get('b').y)) >= 26);
  assert.ok(items[2].x + layout.get('edge').x >= 59);
  assert.equal(items[0].x, 200);
});

test('invalid or offscreen anchors are ignored and pathological crowding stays bounded', () => {
  assert.equal(layoutLabels([{ id: 'x', x: -1, y: 2, textWidth: 30 }, { id: 'y', x: NaN, y: 2, textWidth: 30 }], 390, 490).size, 0);
  const layout = layoutLabels(Array.from({ length: 100 }, (_, id) => ({ id, x: 100, y: 100, textWidth: 100 })), 200, 200);
  assert.equal(layout.size, 100);
  for (const offset of layout.values()) assert.ok(Number.isFinite(offset.x) && Number.isFinite(offset.y));
});
