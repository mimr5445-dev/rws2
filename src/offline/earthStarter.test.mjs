import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  createEarthStarter,
  createEarthTilePainter,
  decodeTopoJsonObject,
  geographicTileBounds,
} from './earthStarter.js';

const packUrl = new URL('../../public/data-packs/earth-starter/', import.meta.url);

function mockCanvas(size = 256) {
  const calls = { fills: 0, strokes: 0, fillsRect: 0, clips: 0 };
  const context = {
    clearRect() {},
    fillRect() { calls.fillsRect++; },
    beginPath() {},
    rect() {},
    clip() { calls.clips++; },
    moveTo() {},
    lineTo() {},
    closePath() {},
    save() {},
    restore() {},
    fill() { calls.fills++; },
    stroke() { calls.strokes++; },
  };
  return { width: size, height: size, calls, getContext: () => context };
}

test('decodes transformed TopoJSON arcs and reversed arc references', () => {
  const topology = {
    type: 'Topology',
    transform: { scale: [0.5, 0.25], translate: [-180, -90] },
    arcs: [[[0, 0], [4, 0], [0, 4], [-4, 0], [0, -4]]],
    objects: {
      countries: {
        type: 'GeometryCollection',
        geometries: [
          { type: 'Polygon', id: '001', properties: { name: 'Testland' }, arcs: [[0]] },
          { type: 'Polygon', id: '002', properties: { name: 'Reverse' }, arcs: [[-1]] },
        ],
      },
    },
  };
  const result = decodeTopoJsonObject(topology);
  assert.equal(result.features.length, 2);
  assert.deepEqual(result.features[0].geometry.coordinates[0][0], [-180, -90]);
  assert.deepEqual(result.features[0].geometry.coordinates[0][1], [-178, -90]);
  assert.deepEqual(result.features[1].geometry.coordinates[0][0], [-180, -90]);
  assert.equal(result.features[0].properties.name, 'Testland');
});

test('rejects invalid topology and geographic tile coordinates', () => {
  assert.throws(() => decodeTopoJsonObject({}, 'countries'), /TopoJSON Topology/);
  assert.throws(() => decodeTopoJsonObject({ type: 'Topology', arcs: [], objects: {} }), /not found/);
  assert.throws(() => geographicTileBounds({ x: 2, y: 0, level: 0 }), /outside/);
  assert.throws(() => geographicTileBounds({ x: -1, y: 0, level: 0 }), /non-negative/);
});

test('uses Cesium geographic tile bounds for a whole-world first level', () => {
  assert.deepEqual(geographicTileBounds({ x: 0, y: 0, level: 0 }), {
    west: -180, east: 0, north: 90, south: -90,
  });
  assert.deepEqual(geographicTileBounds({ x: 1, y: 0, level: 0 }), {
    west: 0, east: 180, north: 90, south: -90,
  });
});

test('paints local geometry onto a canvas without a remote imagery provider', () => {
  const countries = {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature', id: 'x', properties: { name: 'Testland' },
      geometry: { type: 'Polygon', coordinates: [[[-20, -20], [20, -20], [20, 20], [-20, 20], [-20, -20]]] },
    }],
  };
  const canvas = mockCanvas();
  createEarthTilePainter(countries)({ x: 0, y: 0, level: 0 }, canvas);
  assert.equal(canvas.calls.fillsRect, 1);
  assert.equal(canvas.calls.clips, 1);
  assert.equal(canvas.calls.fills, 1);
  assert.equal(canvas.calls.strokes, 2); // graticule and country outline
});

test('smoke harness points only to local pack assets and no remote map source', async () => {
  const [main, html, manifestText] = await Promise.all([
    readFile(new URL('../browser-main.js', import.meta.url), 'utf8'),
    readFile(new URL('../../index.html', import.meta.url), 'utf8'),
    readFile(new URL('manifest.json', packUrl), 'utf8'),
  ]);
  assert.match(main, /\/data-packs\/earth-starter/);
  assert.match(main, /kind: 'canvas'/);
  assert.match(main, /globe\.enableLighting = false/, 'starter geography stays readable on the night side');
  assert.match(main, /globe\.showGroundAtmosphere = false/);
  assert.match(main, /skyAtmosphere\.show = false/);
  assert.match(main, /fog\.enabled = false/);
  assert.doesNotMatch(main, /https?:\/\//i);
  assert.doesNotMatch(html, /https?:\/\//i);
  assert.equal(JSON.parse(manifestText).networkRequired, false);
});

test('starter data pack checksum and country geometry decode are valid', async () => {
  const [manifestText, bytes] = await Promise.all([
    readFile(new URL('manifest.json', packUrl), 'utf8'),
    readFile(new URL('countries-50m.json', packUrl)),
  ]);
  const manifest = JSON.parse(manifestText);
  assert.equal(manifest.networkRequired, false);
  assert.equal(manifest.terrain.elevationDataIncluded, false);
  assert.equal(
    createHash('sha256').update(bytes).digest('hex'),
    manifest.files[0].sha256,
  );
  const topology = JSON.parse(bytes.toString('utf8'));
  const starter = createEarthStarter(topology);
  assert.ok(starter.countryCount >= 200);
  assert.ok(starter.countries.features.some((f) => f.properties.name === 'Fiji'));
  assert.ok(starter.countries.features.every((f) => f.geometry?.coordinates?.length));
});


test('natural map border overlay is transparent and never paints an ocean or country fill', () => {
  const countries = { type: 'FeatureCollection', features: [{ type: 'Feature', id: 'x', properties: {},
    geometry: { type: 'Polygon', coordinates: [[[-20,-20],[20,-20],[20,20],[-20,20],[-20,-20]]] } }] };
  const canvas = mockCanvas();
  createEarthTilePainter(countries, { transparent: true, grid: false })({ x: 0, y: 0, level: 0 }, canvas);
  assert.equal(canvas.calls.fillsRect, 0); assert.equal(canvas.calls.fills, 0);
  assert.equal(canvas.calls.strokes, 1);
});
