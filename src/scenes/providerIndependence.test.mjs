/**
 * Extraction-specific provider and lifecycle checks: imagery, terrain and
 * photoreal are independent; sky is applied before return; no keys are
 * baked in; overlays are independently removable.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createOsmImagery,
  createEsriImagery,
  createIonImagery,
} from '../render/cesium/mapImagery.js';
import {
  createWorldTerrain,
  createKeylessTerrain,
  KEYLESS_TERRAIN_URL,
} from '../render/cesium/mapTerrain.js';
import { selectMapStartupRoute } from '../render/cesium/google3d.js';
import { globeMapEngine } from '../maps/globeEngine.js';
import { createOverlayLayer } from '../engine.js';
import { createStubRenderer } from '../render/stub/index.js';

test('keyless imagery providers need no credentials', () => {
  const osm = createOsmImagery();
  assert.equal(osm.url, 'https://tile.openstreetmap.org/{z}/{x}/{y}.png');
  assert.match(osm.credit.html, /OpenStreetMap/);
  assert.equal(typeof createEsriImagery, 'function');
  assert.throws(() => createIonImagery(2, ''), /requires an explicit token/);
  assert.throws(() => createIonImagery(2, '   '), /requires an explicit token/);
});

test('terrain providers are independent and keyless by default', async () => {
  assert.equal(KEYLESS_TERRAIN_URL, 'https://terrain.reearth.land/cesium-mesh/ellipsoid');
  assert.equal(typeof createKeylessTerrain, 'function');
  assert.equal(typeof createWorldTerrain, 'function');
  await assert.rejects(() => createWorldTerrain(''), /requires an explicit ion token/);
});

test('startup route and map engine choose available providers', () => {
  assert.equal(selectMapStartupRoute({}), 'osm');
  assert.equal(selectMapStartupRoute({ googleApiKey: 'k' }), 'google-direct');
  assert.equal(selectMapStartupRoute({ cesiumToken: 't' }), 'google-ion');
  assert.deepEqual(globeMapEngine.imagery.osm(), {
    kind: 'xyz',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    tiling: 'webMercator',
    maxLevel: 19,
    credit: { text: '© OpenStreetMap contributors' },
  });
  assert.equal(globeMapEngine.imagery.esri().kind, 'xyz');
});

test('stub renderer has independent base, imagery and sky ports', async () => {
  const renderer = createStubRenderer();
  const { globe } = renderer;
  assert.equal(typeof globe.setBase, 'function');
  assert.equal(typeof globe.setTerrain, 'function');
  assert.equal(typeof globe.setPhotoreal, 'function');
  assert.equal(typeof globe.sky.set, 'function');
  assert.equal(typeof globe.imagery.add, 'function');
  const a = globe.imagery.add({ kind: 'xyz', url: 'https://a.invalid/{z}/{x}/{y}.png' });
  const b = globe.imagery.add({ kind: 'xyz', url: 'https://b.invalid/{z}/{x}/{y}.png' });
  assert.equal(globe.imagery.list().length, 2);
  a.remove();
  assert.deepEqual(globe.imagery.list(), [b]);
  await globe.setTerrain(null);
  await globe.setPhotoreal(null);
  globe.sky.set({ stars: false });
  assert.equal(globe.sky.get().stars, false);
  b.remove();
  assert.deepEqual(globe.imagery.list(), []);
  renderer.destroy();
});

test('overlay layers are independent and idempotently disposable', () => {
  const renderer = createStubRenderer();
  const calls = [];
  const disposeA = createOverlayLayer(renderer, ({ draw, own }) => {
    const set = draw.points({ id: 'a' });
    calls.push('setup-a');
    own(() => calls.push('owned-a'));
    return () => calls.push('teardown-a');
  }, { id: 'a' });
  const disposeB = createOverlayLayer(renderer, () => {
    calls.push('setup-b');
    return { dispose: () => calls.push('dispose-b') };
  }, { id: 'b' });
  assert.deepEqual(calls, ['setup-a', 'setup-b']);
  disposeA();
  disposeA();
  assert.deepEqual(calls, ['setup-a', 'setup-b', 'teardown-a', 'owned-a']);
  disposeB();
  assert.deepEqual(calls, ['setup-a', 'setup-b', 'teardown-a', 'owned-a', 'dispose-b']);
  renderer.destroy();
});

test('overlay setup failure does not leave an owner behind', () => {
  const renderer = createStubRenderer();
  assert.throws(() => createOverlayLayer(renderer, null), /setup must be a function/);
  assert.throws(() => createOverlayLayer(null, () => {}), /draw and query ports/);
  renderer.destroy();
});

test('engine facade wires initial sky/base and independent setters', async () => {
  const { createGlobeEngine } = await import('../engine.js');
  const renderer = createStubRenderer();
  const calls = [];
  const baseSet = renderer.globe.setBase.bind(renderer.globe);
  const skySet = renderer.globe.sky.set.bind(renderer.globe.sky);
  renderer.globe.setBase = async (base) => {
    calls.push(['setBase', base]);
    return baseSet(base);
  };
  renderer.globe.sky.set = (settings) => {
    calls.push(['sky', settings]);
    return skySet(settings);
  };
  const initial = [{ kind: 'xyz', url: 'https://a.invalid/{z}/{x}/{y}.png' }];
  const engine = await createGlobeEngine({
    container: {},
    renderer,
    sky: { stars: false },
    imagery: initial,
    terrain: { kind: 'ellipsoid' },
  });
  assert.deepEqual(calls[0], ['sky', { stars: false }]);
  assert.deepEqual(calls[1], [
    'setBase',
    { imagery: initial, terrain: { kind: 'ellipsoid' } },
  ]);
  assert.equal(engine.renderer, renderer);
  assert.equal(renderer.globe.sky.get().stars, false);
  assert.equal(renderer.globe.isGlobeVisible(), true);
  assert.equal(engine.imagery.length, 1);

  await engine.setImagery([
    { kind: 'xyz', url: 'https://b.invalid/{z}/{x}/{y}.png' },
    { kind: 'xyz', url: 'https://c.invalid/{z}/{x}/{y}.png' },
  ]);
  assert.equal(engine.imagery.length, 2);
  assert.deepEqual(
    renderer.globe.imagery.list().map((layer) => layer.spec?.url ?? layer.url),
    ['https://b.invalid/{z}/{x}/{y}.png', 'https://c.invalid/{z}/{x}/{y}.png'],
  );

  const surface = renderer.globe.surfaceVersion();
  await engine.setTerrain({ kind: 'ellipsoid', exaggeration: 1.5 });
  assert.notEqual(renderer.globe.surfaceVersion(), surface);
  assert.deepEqual(await engine.setPhotoreal(null), { route: 'none' });

  let disposed = 0;
  const off = engine.addOverlay(({ own }) => {
    own(() => disposed++);
  });
  off();
  off();
  assert.equal(disposed, 1);
  engine.destroy();
});

test('engine facade passes options to a supplied plugin before base setup', async () => {
  const { createGlobeEngine } = await import('../engine.js');
  const renderer = createStubRenderer();
  const calls = [];
  const plugin = {
    id: 'fake',
    async create(options) {
      calls.push(options);
      return renderer;
    },
  };
  const controller = new AbortController();
  const clock = { now: () => 1, date: () => 2 };
  const engine = await createGlobeEngine({
    container: { tag: 'container' },
    plugin,
    credentials: { googleApiKey: 'key', worldDataToken: 'world' },
    signal: controller.signal,
    msaa: 2,
    sky: { fog: false },
    time: 123,
    clock,
    cameraController: () => {},
  });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].container.tag, 'container');
  assert.equal(calls[0].googleApiKey, 'key');
  assert.equal(calls[0].worldDataToken, 'world');
  assert.equal(calls[0].msaa, 2);
  assert.deepEqual(calls[0].sky, { fog: false });
  assert.equal(calls[0].time, 123);
  assert.equal(calls[0].clock, clock);
  assert.equal(typeof calls[0].cameraController, 'function');
  assert.ok(calls[0].signal instanceof AbortSignal);
  controller.abort();
  assert.equal(calls[0].signal.aborted, true);
  engine.destroy();
  assert.equal(renderer.isDestroyed?.() ?? true, true);
});
