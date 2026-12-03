import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createEarthStarter } from './earthStarter.js';
import { countryAt, countryViewBounds } from './countrySelection.js';

const square = (x, y, size) => [[x,y],[x+size,y],[x+size,y+size],[x,y+size],[x,y]];
const feature = (rings) => ({ properties: { name: 'Test' }, geometry: { type: 'Polygon', coordinates: rings } });

test('country selection excludes ocean and polygon holes', () => {
  const f = feature([square(0,0,10), square(3,3,2)]);
  const countries = { features: [f] };
  assert.equal(countryAt(countries, 1, 1), f);
  assert.equal(countryAt(countries, 4, 4), null);
  assert.equal(countryAt(countries, 30, 30), null);
  assert.equal(countryAt(countries, NaN, 0), null);
});

test('dateline polygon is selectable on either side, not at Greenwich', () => {
  const f = feature([[[170,-10],[-170,-10],[-170,10],[170,10],[170,-10]]]);
  const countries = { features: [f] };
  assert.equal(countryAt(countries, 179, 0), f);
  assert.equal(countryAt(countries, -179, 0), f);
  assert.equal(countryAt(countries, 0, 0), null);
  const bounds = countryViewBounds(f);
  assert.ok(bounds.east - bounds.west < 40);
});

test('camera bounds use main component rather than distant islands', () => {
  const f = { geometry: { type: 'MultiPolygon', coordinates: [[square(0,0,10)], [square(120,0,1)]] } };
  assert.ok(countryViewBounds(f).east < 20);
  assert.equal(countryViewBounds({}), null);
});

test('bundled geography selects Yemen at Sanaa and misses ocean', async () => {
  const topology = JSON.parse(await readFile(new URL('../../public/data-packs/earth-starter/countries-50m.json', import.meta.url)));
  const { countries } = createEarthStarter(topology);
  assert.equal(countryAt(countries, 44.2075, 15.3694)?.properties.name, 'Yemen');
  assert.equal(countryAt(countries, -140, 0), null);
  const bounds = countryViewBounds(countryAt(countries, 44.2075, 15.3694));
  assert.ok(bounds.west < 44.2075 && bounds.east > 44.2075);
});
