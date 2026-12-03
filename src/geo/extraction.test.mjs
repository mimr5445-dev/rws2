/**
 * Extraction-specific geodesy checks: WGS84 round trips at the dateline and
 * poles, heights above the ellipsoid, and no application datum/flat-earth
 * assumptions.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Cesium from 'cesium';
import {
  WGS84,
  fromDegrees,
  fromRadians,
  toLonLatH,
  toCartographicRadians,
  geodeticSurfaceNormal,
  rayEllipsoid,
  ellipsoidOf,
  offsetEllipsoid,
} from './ellipsoid.js';
import { wrapLongitude, toDegrees, toRadians } from './vector.js';
import { eastNorthUp, framePoint, inverseFramePoint } from './frames.js';
import { geodesicAt } from './geodesic.js';
import { horizonFrom } from './horizon.js';

const close = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;
const norm = (v) => Math.hypot(v.x, v.y, v.z);

test('WGS84 radii match Cesium and degree/radian helpers round-trip', () => {
  assert.deepEqual(WGS84.radii, {
    x: Cesium.Ellipsoid.WGS84.radii.x,
    y: Cesium.Ellipsoid.WGS84.radii.y,
    z: Cesium.Ellipsoid.WGS84.radii.z,
  });
  for (const d of [-720, -180, -0, 0, 180, 540]) {
    assert.ok(close(toRadians(toDegrees(d)), d), String(d));
  }
});

test('fromDegrees/toLonLatH agree with Cesium across the dateline', () => {
  for (const [lon, lat, h] of [
    [180, 0, 0],
    [-180, 0, 0],
    [179.999999, 45, 1234.5],
    [-179.999999, -45, -12.25],
    [0, 0, 0],
    [12.5, -33.25, 8848],
  ]) {
    const ours = fromDegrees(lon, lat, h);
    const theirs = Cesium.Cartesian3.fromDegrees(lon, lat, h);
    assert.ok(Math.abs(ours.x - theirs.x) < 1e-6, `${lon} x`);
    assert.ok(Math.abs(ours.y - theirs.y) < 1e-6, `${lon} y`);
    assert.ok(Math.abs(ours.z - theirs.z) < 1e-6, `${lon} z`);
    const back = toLonLatH(ours);
    const expectedLon = lon === 180 ? 180 : lon === -180 ? -180 : ((lon + 540) % 360) - 180;
    assert.ok(close(back.lat, lat, 1e-9), `${lon} lat`);
    assert.ok(close(back.lon, expectedLon, 1e-9), `${lon} lon`);
    assert.ok(close(back.height, h, 1e-6), `${lon} height`);
  }
});

test('poles preserve latitude, longitude convention and ellipsoid height', () => {
  for (const lat of [-90, 90]) {
    for (const lon of [-180, -45, 0, 120, 180]) {
      const back = toLonLatH(fromDegrees(lon, lat, 2500));
      assert.ok(close(back.lat, lat, 1e-9), `${lat}/${lon} lat`);
      assert.ok(close(back.lon, lon, 1e-9), `${lat}/${lon} lon`);
      assert.ok(close(back.height, 2500, 1e-6), `${lat}/${lon} h`);
      const c = Cesium.Cartographic.fromDegrees(lon, lat, 2500);
      const cartesian = Cesium.Ellipsoid.WGS84.cartographicToCartesian(c);
      const ours = fromDegrees(lon, lat, 2500);
      assert.ok(Cesium.Cartesian3.distance(ours, cartesian) < 1e-6);
    }
  }
});

test('surface normal, ENU frame and ray-ellipsoid are WGS84 and invertible', () => {
  for (const [lon, lat, h] of [[0, 0, 0], [180, 0, 0], [17, 89.9, 100], [-150, -80, 0]]) {
    const p = fromDegrees(lon, lat, h);
    const n = geodeticSurfaceNormal(p);
    assert.ok(close(norm(n), 1, 1e-12));
    const frame = eastNorthUp(p);
    const local = framePoint(frame, p);
    const back = inverseFramePoint(frame, local);
    assert.ok(Math.hypot(back.x - p.x, back.y - p.y, back.z - p.z) < 1e-6);
    if (h === 0) {
      const hit = rayEllipsoid({ origin: { x: p.x + n.x * 1000, y: p.y + n.y * 1000, z: p.z + n.z * 1000 }, direction: { x: -n.x, y: -n.y, z: -n.z } });
      assert.ok(hit && Math.abs(hit.x - p.x) < 1e-6);
    }
  }
  const c = toCartographicRadians(fromDegrees(200, 10, 50));
  assert.ok(close(toDegrees(c.lon), -160, 1e-9));
});

test('offset and custom ellipsoids keep geodetic behaviour', () => {
  const raised = offsetEllipsoid(1000);
  const p = fromRadians(toRadians(30), toRadians(60), 0);
  const llh = toLonLatH(p, raised);
  assert.ok(llh);
  assert.ok(Number.isFinite(llh.height));
  assert.deepEqual(ellipsoidOf({ x: 1, y: 2, z: 3 }).radii, { x: 1, y: 2, z: 3 });
});

test('geodesic at dateline uses short path and stays on WGS84', () => {
  const g = geodesicAt(179.9, 10, -179.9, 12, 0.5);
  assert.ok(Math.abs(g.lon) > 179, `wrapped ${g.lon}`);
  assert.ok(Number.isFinite(g.lat));
  const horizon = horizonFrom(fromDegrees(179, 0, 10000));
  assert.equal(typeof horizon.isPointVisible, 'function');
  assert.equal(horizon.isPointVisible(fromDegrees(179, 0, 0)), true);
});

test('longitude wrapping is stable at boundaries', () => {
  assert.equal(wrapLongitude(180), -180);
  assert.equal(wrapLongitude(-180), -180);
  assert.equal(wrapLongitude(540), -180);
  assert.equal(wrapLongitude(0), 0);
});
