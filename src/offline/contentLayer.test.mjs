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

test('arrow material shows direction and circular range uses bounded surface radius at center', async () => {
  const { PolylineArrowMaterialProperty } = await import('cesium');
  const entities = new Set();
  const viewer = { camera: { positionWC: Cartesian3.fromDegrees(0, 0, 10000000) }, entities: {
    add(spec) { entities.add(spec); return spec; }, remove(spec) { entities.delete(spec); },
  }, scene: { globe: { ellipsoid: Ellipsoid.WGS84 }, requestRender() {} } };
  const layer = createContentLayer(viewer);
  const start = { lon: 0, lat: 0 }, end = { lon: 1, lat: 0 };
  layer.render([{ kind: 'arrow', title: 'اتجاه', color: '#ff0000', points: [start, end] },
    { kind: 'circle', title: 'نطاق', color: '#00ff00', points: [start, end] }], null, true);
  const arrow = [...entities].find(e => e.polyline), circle = [...entities].find(e => e.ellipse);
  assert.ok(arrow.polyline.material instanceof PolylineArrowMaterialProperty);
  assert.equal(arrow.point, undefined, 'arrowhead is not covered by a point');
  assert.equal(arrow.polyline.width, 18);
  assert.equal(arrow.polyline.positions.length, 2);
  assert.ok(Math.abs(circle.ellipse.semiMajorAxis - 111319.490793) < 0.001);
  assert.equal(circle.ellipse.semiMajorAxis, circle.ellipse.semiMinorAxis);
  assert.ok(Cartesian3.distance(circle.position, Cartesian3.fromDegrees(0, 0, 5000)) < 0.01);
  assert.equal(circle.label.show.getValue(), true);
  viewer.camera.positionWC = Cartesian3.fromDegrees(180, 0, 10000000);
  assert.equal(circle.label.show.getValue(), false);
  layer.render([], null, true); assert.equal(entities.size, 0);
});

test('content layer destroy releases its layout listener and owned entities', () => {
  const entities = new Set(); let removed = false, requests = 0;
  const viewer = { camera: { positionWC: Cartesian3.fromDegrees(0, 0, 1e7) }, entities: {
    add(spec) { entities.add(spec); return spec; }, remove(spec) { entities.delete(spec); },
  }, scene: { globe: { ellipsoid: Ellipsoid.WGS84 }, requestRender() { requests++; },
    preRender: { addEventListener() { return () => { removed = true; }; } } } };
  const layer = createContentLayer(viewer);
  layer.render([{ kind: 'marker', title: 'A', color: '#ffffff', points: [{ lon: 0, lat: 0 }] }], null, true);
  layer.destroy(); assert.equal(removed, true); assert.equal(entities.size, 0); assert.equal(requests, 2);
});

test('vehicle uses a local 3D model on the ellipsoid and participates in visibility', () => {
  const entities = new Set();
  const viewer = { camera: { positionWC: Cartesian3.fromDegrees(0, 0, 1e7) }, entities: {
    add(spec) { entities.add(spec); return spec; }, remove(spec) { entities.delete(spec); },
  }, scene: { globe: { ellipsoid: Ellipsoid.WGS84 }, requestRender() {} } };
  const layer = createContentLayer(viewer);
  layer.render([{ kind: 'vehicle', title: 'Tank', color: '#ffffff', points: [{ lon: 0, lat: 0 }] }], null, true);
  const vehicle = [...entities][0];
  assert.equal(vehicle.model.uri, '/scene-assets/quaternius-tank.glb');
  assert.ok(Cartesian3.distance(vehicle.position, Cartesian3.fromDegrees(0, 0, 0)) < 0.001);
  layer.render([], null, false); assert.equal(entities.size, 0);
});
