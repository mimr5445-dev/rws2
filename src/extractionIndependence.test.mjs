/**
 * Extraction-specific independence checks: the shipped runtime and package
 * do not depend on the excluded application layers, datasets or services,
 * and the production facade can be imported in Node without a DOM. The
 * runtime scan deliberately excludes test files and `src/testSupport/`: those
 * are not shipped/imported by the package runtime and some restored upstream
 * harnesses mention application-only fixtures. Bundled-data checks below are
 * separate and whitelist only the two retained JSON files.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const p = path.join(dir, name);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

const runtimeFiles = () =>
  walk(SRC).filter(
    (p) =>
      /\.(js|mjs)$/.test(p) &&
      !/\.test\.mjs$/.test(p) &&
      !relative(p).startsWith('src/testSupport/'),
  );
const source = (p) => readFileSync(p, 'utf8');
const relative = (p) => path.relative(ROOT, p).split(path.sep).join('/');

test('engine facade imports in Node with its documented public surface', async () => {
  const engine = await import(pathToFileURL(path.join(SRC, 'engine.js')).href);
  assert.equal(typeof engine.createGlobeEngine, 'function');
  assert.equal(typeof engine.createOverlayLayer, 'function');
  assert.equal(typeof engine.parseSceneDocument, 'function');
  assert.equal(typeof engine.resolveCameraPose, 'function');
  assert.equal(typeof engine.sampleCameraMove, 'function');
  assert.equal(typeof engine.createCameraMotion, 'function');
  assert.equal(typeof engine.createStubRenderer, 'function');
  assert.equal(typeof engine.createOsmImagery, 'function');
  assert.ok(Object.keys(engine).length > 150);
  assert.ok(engine.geo && engine.geo.WGS84);
});

test('runtime graph has no excluded layer or data dependencies', () => {
  const forbidden = [
    'layers/earthquakes', 'layers/cyclones', 'layers/perimeters', 'layers/vessels',
    'layers/satellites', 'layers/traffic', 'layers/transit', 'layers/bikeshare',
    'layers/alpr', 'layers/cctv', 'layers/flights', 'layers/military',
    'layers/firms', 'layers/gnss', 'layers/installations',
    'layers/airQuality', 'layers/directions', 'layers/localAdsb', 'layers/awareness',
    'layers/recentImagery', 'annotations/', 'voice/', 'openai', 'intelligence-HUD',
    'src/cities', 'data/cities', 'airports.json', 'worldCities',
  ];
  for (const file of runtimeFiles()) {
    const text = source(file);
    for (const token of forbidden) {
      assert.ok(!text.includes(token), `${relative(file)} mentions ${token}`);
    }
    for (const match of text.matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/g)) {
      const spec = match[1];
      if (spec.startsWith('.')) {
        const resolved = path.resolve(path.dirname(file), spec);
        assert.ok(
          existsSync(resolved) || existsSync(`${resolved}.js`) || existsSync(path.join(resolved, 'index.js')) || /\.(json|css|svg|png|jpg|glb)$/.test(resolved),
          `${relative(file)} imports missing ${spec}`,
        );
      }
    }
  }
});

test('no application datasets are shipped as runtime data', () => {
  const dataDir = path.join(SRC, 'data');
  const files = existsSync(dataDir) ? walk(dataDir).map(relative) : [];
  const excluded = /airport|cities|countries|military|cctv|radio|news|weather|earthquake|fire|vessel|aircraft|satellite|bikeshare|traffic|transit|alpr|gnss|firms|installations|directions|localAdsb|cyclone/i;
  const offending = files.filter((f) => excluded.test(f) && !/aircraftViews|icon|sprite|screenRotation|bundledJson|scenePick|viewSheet|cameraArrival|cameraFraming|detectionOcclusion|entityRecords|followed|iconAtlas|iconSegment|iconSet|iconTrueSize|motionModel/.test(f));
  assert.deepEqual(offending, []);
  assert.ok(existsSync(path.join(SRC, 'data/aircraftViews.json')) === false);
  assert.ok(existsSync(path.join(SRC, 'data/vessels.json')) === false);
});

test('package manifest has no application packages or install-time services', () => {
  const pkg = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['cesium', 'kdbush']);
  assert.deepEqual(deps.cesium, '1.138.0');
  assert.deepEqual(deps.kdbush, '4.0.2');
  for (const name of ['vue', 'pinia', 'react', 'openai', 'express', 'socket.io', 'ws', 'maplibre-gl'])
    assert.ok(!(name in deps), name);
  assert.ok(!pkg.scripts.postinstall);
  assert.ok(!pkg.scripts.preinstall);
});

test('runtime has no credential or provider key literals', () => {
  const secret = /AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9]{20,}|access_token=[A-Za-z0-9]{20,}|Bearer\s+[A-Za-z0-9._-]{20,}/;
  for (const file of runtimeFiles()) {
    const text = source(file);
    assert.ok(!secret.test(text), `${relative(file)} contains a credential-like literal`);
  }
  assert.ok(!existsSync(path.join(ROOT, '.env')));
});

test('extracted sky assets are the only bundled large data', () => {
  const assets = walk(SRC).filter((p) => /\.(json|bin|dat|png|jpg|glb)$/i.test(p));
  for (const asset of assets) {
    const rel = relative(asset);
    assert.ok(
      rel === 'src/data/local_data/sky/bright_stars.json' ||
        rel === 'src/render/conformance/goldens/camera.json',
      `unexpected bundled data ${rel}`,
    );
  }
  assert.deepEqual(
    assets.map(relative).sort(),
    [
      'src/data/local_data/sky/bright_stars.json',
      'src/render/conformance/goldens/camera.json',
    ],
  );
  const bundledBytes = assets.reduce((n, p) => n + statSync(p).size, 0);
  assert.ok(bundledBytes < 350 * 1024, `bundled JSON is ${bundledBytes} bytes`);
});
