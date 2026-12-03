import test from 'node:test';
import assert from 'node:assert/strict';
import { searchCountries } from './countrySearch.js';

const countries = { features: ['Yemen', 'Iran', 'Ireland', 'Côte d’Ivoire', 'South Korea', 'Korea'].map((name) => ({ properties: { name } })) };
test('local country search is case/accent insensitive and ranks prefixes first', () => {
  assert.equal(searchCountries(countries, ' YEM ')[0].properties.name, 'Yemen');
  assert.equal(searchCountries(countries, 'cote')[0].properties.name, 'Côte d’Ivoire');
  assert.deepEqual(searchCountries(countries, 'korea').map((f) => f.properties.name), ['Korea', 'South Korea']);
});
test('empty and missing countries yield no search results; limits apply', () => {
  assert.deepEqual(searchCountries(countries, ''), []);
  assert.deepEqual(searchCountries(countries, '<script>'), []);
  assert.equal(searchCountries(countries, 'ir', 1).length, 1);
  assert.equal(searchCountries(countries, 'ir', 0).length, 0);
});
