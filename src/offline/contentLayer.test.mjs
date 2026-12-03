import { Cartesian3, Ellipsoid } from 'cesium';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createContentLayer } from './contentLayer.js';

test('content renderer owns only its entities and hides content without removing other layers', () => {
  const countryOutline = { id: 'country-outline' };
  const entities = new Set([countryOutline]);
  let frames = 0;
  const viewer = { camera: { positionWC: Cartesian3.fromDegrees(0, 0, 10000000) }, entities: {
    add(spec) { entities.add(spec); return spec; },
    remove(spec) { entities.delete(spec); },
  }, scene: { globe: { ellipsoid: Ellipsoid.WGS84 }, requestRender() { frames++; } } };
  const layer = createContentLayer(viewer);
  const marker = { kind: 'marker', title: 'صنعاء', color: '#ffe39a', points: [{ lon: 44, lat: 15 }] };
  const measurement = { kind: 'measurement', title: 'قياس', color: '#00ff00', points: [{ lon: 0, lat: 0 }, { lon: 1, lat: 0 }] };
  layer.render([marker, measurement], null, true);
  assert.equal(entities.size, 3);
  const line = [...entities].find((item) => item.polyline);
  assert.match(line.label.text, /111\.32 km/);
  assert.equal(line.polyline.positions.length, 2);
  assert.equal(line.label.show.getValue(), true);
  viewer.camera.positionWC = Cartesian3.fromDegrees(180, 0, 10000000);
  assert.equal(line.label.show.getValue(), false);
  layer.render([marker], { lon: 45, lat: 16 }, true);
  assert.equal(entities.size, 3); // country, marker, transient start
  assert.ok(entities.has(countryOutline));
  layer.render([marker], null, false);
  assert.equal(entities.size, 1);
  assert.equal(frames, 3);
});
