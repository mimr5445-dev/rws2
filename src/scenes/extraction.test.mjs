/**
 * Extraction-specific scene document checks: official version 7 validation,
 * round-trip, rejection of invalid/version-ahead documents, no built-in
 * application recipes, and camera sampling over the dateline and poles.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCENE_DOCUMENT_VERSION,
  SCENE_DOCUMENT_LIMITS,
  SceneDocumentError,
  parseSceneDocument,
  validateSceneDocument,
  stringifySceneDocument,
} from '../director/document.js';
import { resolveCameraPose, resolveCameraMove, sampleCameraMove } from '../director/camera.js';
import { sceneSeekState, cameraAtProgress, sceneTimingForShot } from '../director/timeline.js';
import {
  PROJECT_VERSION,
  createDefaultProject,
  normalizeProject,
  normalizeShot,
  normalizeLayerEntry,
  recipeToScene,
} from './project.js';

const doc = (overrides = {}) => ({
  version: 7,
  scenes: [
    {
      id: 'scene-a',
      title: 'Dateline and pole',
      anchors: [
        { id: 'a', lat: 89.9, lon: 179.9, alt: 1200, altitudeReference: 'ellipsoid' },
      ],
      shots: [
        {
          id: 'shot-a',
          title: 'Cross the dateline',
          durationSec: 2,
          holdSec: 0.5,
          camera: { anchorId: 'a', heading: 350, pitch: -45, roll: 0 },
          move: {
            from: { lat: 80, lon: -179.9, alt: 5000, altitudeReference: 'ellipsoid' },
            easing: 'cubic-in-out',
          },
        },
      ],
      ...overrides,
    },
  ],
});

test('official scene version is unchanged and default project is empty', () => {
  assert.equal(SCENE_DOCUMENT_VERSION, 7);
  assert.equal(PROJECT_VERSION, 7);
  const empty = createDefaultProject();
  assert.equal(empty.version, 7);
  assert.deepEqual(empty.scenes, []);
  assert.deepEqual(empty.installedBuiltInSceneIds, []);
  assert.equal(validateSceneDocument(empty), empty);
});

test('version 7 documents round-trip exactly', () => {
  const parsed = parseSceneDocument(JSON.stringify(doc()));
  assert.equal(parsed.scenes[0].shots[0].camera.heading, 350);
  const text = stringifySceneDocument(parsed);
  const again = parseSceneDocument(text);
  assert.deepEqual(again, parsed);
  assert.equal(stringifySceneDocument(again), text);
});

test('invalid, unsafe and future documents are rejected', () => {
  const fail = (value, match) => {
    assert.throws(
      () => (typeof value === 'string' ? parseSceneDocument(value) : validateSceneDocument(value)),
      (error) => {
        assert.ok(error instanceof SceneDocumentError);
        if (match) assert.match(error.message, match);
        return true;
      },
    );
  };
  fail('{', /invalid JSON/);
  fail(JSON.stringify({ version: 99, scenes: [] }), /unsupported scene project version/);
  fail({ version: 7, scenes: [], extra: true }, /unsupported field/);
  fail({ version: 7, scenes: [{ id: 'x', shots: [{ id: 's', camera: { lat: 'north', lon: 0, alt: 0 } }] }] });
  fail(JSON.parse('{"version":7,"scenes":[{"id":"x","shots":[],"__proto__":{}}]}')); 
  fail(JSON.stringify({ version: 7, scenes: new Array(SCENE_DOCUMENT_LIMITS.scenes + 1).fill({ shots: [] }) }));
  const huge = 'x'.repeat(SCENE_DOCUMENT_LIMITS.bytes + 1);
  assert.throws(() => parseSceneDocument(huge), /file exceeds/);
  assert.throws(() => stringifySceneDocument({ version: 7, scenes: [{}] }), SceneDocumentError);
});

test('normalization and caller-supplied recipes still work without built-ins', () => {
  assert.deepEqual(normalizeLayerEntry(true), { enabled: true });
  assert.deepEqual(normalizeLayerEntry({ enabled: 1, params: { a: 1 } }), {
    enabled: true,
    params: { a: 1 },
  });
  const shot = normalizeShot({ id: 's', camera: { lat: 1, lon: 2, alt: 3 } }, { projectVersion: 7 });
  assert.equal(shot.id, 's');
  assert.equal(shot.camera.lat, 1);
  const recipe = {
    id: 'r',
    title: 'Caller recipe',
    cameraPath: [{ lat: 10, lon: 20, alt: 1000, heading: 0, pitch: -30, roll: 0 }],
  };
  const made = recipeToScene(recipe);
  assert.equal(made.id, 'r');
  assert.equal(made.shots.length, 1);
  const normalized = normalizeProject(JSON.parse(JSON.stringify(doc())));
  assert.equal(normalized.scenes[0].shots[0].camera.anchorId, 'a');
});

test('camera move sampling crosses the dateline the short way', () => {
  const move = {
    from: { lat: 0, lon: 179.8, alt: 0, heading: 350, pitch: -20, roll: 0 },
    to: { lat: 2, lon: -179.8, alt: 1000, heading: 10, pitch: -30, roll: 10 },
    easing: 'linear',
    durationSec: 4,
  };
  const mid = sampleCameraMove(move, 0.5);
  assert.ok(Math.abs(mid.lon) > 179, `lon ${mid.lon}`);
  assert.equal(mid.lat, 1);
  assert.equal(mid.alt, 500);
  assert.ok(Math.abs(mid.heading) === 0 || Math.abs(mid.heading) === 360);
  assert.equal(mid.roll, 5);
  assert.deepEqual(sampleCameraMove(move, 0), move.from);
  assert.deepEqual(sampleCameraMove(move, 1), move.to);
  assert.deepEqual(sampleCameraMove(move, -5), move.from);
  assert.deepEqual(sampleCameraMove(move, 5), move.to);
  const viaAnchor = resolveCameraMove(
    { anchors: [{ id: 'a', lat: 90, lon: 0, alt: 100 }] },
    { camera: { anchorId: 'a', heading: 0, pitch: -90, roll: 0 }, move: { from: { lat: 0, lon: 0, alt: 0 }, easing: 'linear' }, durationSec: 1 },
  );
  assert.equal(viaAnchor.to.lat, 90);
});

test('timeline seek is stable at shot boundaries and across the dateline', () => {
  const scene = {
    id: 's',
    anchors: [],
    shots: [
      { id: 'a', durationSec: 2, holdSec: 0, camera: { lat: 0, lon: 179, alt: 0 } },
      { id: 'b', durationSec: 4, holdSec: 0, camera: { lat: 0, lon: -179, alt: 100 } },
    ],
  };
  const timing = sceneTimingForShot(scene, scene.shots[1], () => 2);
  assert.equal(timing.shotIndex, 1);
  const seek = sceneSeekState(scene, 0.5, () => 2, () => 0);
  assert.equal(seek.shotIndex, 1);
  assert.ok(seek.camera.lon === 179 || seek.camera.lon === -179);
  assert.deepEqual(cameraAtProgress({ lat: 0, lon: 179, alt: 0, heading: 0, pitch: -30, roll: 0 }, { lat: 0, lon: -179, alt: 0, heading: 0, pitch: -30, roll: 0 }, 0.5),
    cameraAtProgress({ lat: 0, lon: 179, alt: 0, heading: 0, pitch: -30, roll: 0 }, { lat: 0, lon: -179, alt: 0, heading: 0, pitch: -30, roll: 0 }, 0.5));
  assert.equal(cameraAtProgress({ lat: 0, lon: 179, alt: 0 }, { lat: 0, lon: -179, alt: 0 }, 1).lon, -179);
});

test('anchor resolution does not depend on the live viewport', () => {
  const scene = { anchors: [{ id: 'p', lat: -80, lon: 45, alt: 200 }] };
  const pose = resolveCameraPose(scene, { anchorId: 'p', heading: 1, pitch: 2, roll: 3 });
  assert.deepEqual(pose, { lat: -80, lon: 45, alt: 200, heading: 1, pitch: 2, roll: 3 });
  assert.throws(() => resolveCameraPose(scene, { anchorId: 'missing' }), /anchor is unavailable/);
});
