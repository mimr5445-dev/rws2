import assert from 'node:assert/strict';
import test from 'node:test';
import * as Cesium from 'cesium';
import { createCesiumInput } from './input.js';
import { createCesiumCamera } from './camera.js';
import { FRAME_MS, headlessCamera, withVirtualClock } from './cameraGoldens.js';
import { buildPlaybackQueue, playSceneQueue } from '../../director/playback.js';

function inputHarness(scene) {
  const documentListeners = new Map();
  const canvasListeners = new Map();
  const canvas = {
    addEventListener(type, fn) {
      if (!canvasListeners.has(type)) canvasListeners.set(type, new Set());
      canvasListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      canvasListeners.get(type)?.delete(fn);
    },
    contains(target) {
      return target === this;
    },
    getBoundingClientRect: () => ({ left: 0, top: 0 }),
  };
  scene.canvas = canvas;
  const document = {
    addEventListener(type, fn) {
      if (!documentListeners.has(type)) documentListeners.set(type, new Set());
      documentListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      documentListeners.get(type)?.delete(fn);
    },
    dispatch(type, details = {}) {
      const event = { type, target: canvas, isTrusted: true, ...details };
      for (const fn of [...(documentListeners.get(type) ?? [])]) fn(event);
      if (type === 'wheel')
        for (const fn of [...(canvasListeners.get(type) ?? [])]) fn(event);
    },
    listenerCount: () =>
      [...documentListeners.values()].reduce((n, set) => n + set.size, 0) +
      [...canvasListeners.values()].reduce((n, set) => n + set.size, 0),
  };
  const handler = {
    setInputAction() {},
    isDestroyed: () => false,
    destroy() {},
  };
  const input = createCesiumInput(
    { scene },
    {
      document,
      createHandler: () => handler,
      report: (error) => {
        throw error;
      },
    },
  );
  return { input, document };
}

function cameraHarness() {
  const { scene, camera } = headlessCamera();
  scene.postUpdate = new Cesium.Event();
  scene.requestRender = () => {};
  const cameraPort = createCesiumCamera({
    scene,
    camera,
    report: (error) => {
      throw error;
    },
  });
  return { scene, camera, port: cameraPort.port, dispose: cameraPort.dispose };
}

function advance(scene, clock, frames = 1) {
  for (let i = 0; i < frames; i++) {
    clock.now += FRAME_MS;
    scene.tweens.update();
    scene.postUpdate.raiseEvent(scene);
  }
}

async function startAndFinish(scene, port, clock, durationS = 0.25) {
  const flight = port.flyTo(
    { lon: 22, lat: 12, height: 900_000 },
    { durationS },
  );
  for (let i = 0; i < durationS * 60 + 10 && port.flying; i++)
    advance(scene, clock);
  return flight.done;
}

test('wheel input cancels the active Cesium flight and the camera stays at the interrupted pose', async () => {
  await withVirtualClock(async (clock) => {
    const { scene, camera, port, dispose } = cameraHarness();
    const { input, document } = inputHarness(scene);
    const flight = port.flyTo(
      { lon: 70, lat: 45, height: 2_000_000 },
      { durationS: 2 },
    );
    advance(scene, clock, 20);
    const interrupted = Cesium.Cartesian3.clone(camera.positionWC);
    document.dispatch('wheel', { clientX: 120, clientY: 90, deltaY: 120 });
    assert.equal(await flight.done, 'cancelled');
    advance(scene, clock, 60);
    assert.ok(Cesium.Cartesian3.equalsEpsilon(camera.positionWC, interrupted, 1e-7));
    input.dispose();
    dispose();
  });
});

test('a real drag threshold cancels the active Cesium flight and does not resume it', async () => {
  await withVirtualClock(async (clock) => {
    const { scene, camera, port, dispose } = cameraHarness();
    const { input, document } = inputHarness(scene);
    const flight = port.flyTo(
      { lon: -100, lat: 30, height: 1_500_000 },
      { durationS: 2 },
    );
    advance(scene, clock, 20);
    document.dispatch('pointerdown', { pointerId: 4, clientX: 40, clientY: 55 });
    document.dispatch('pointermove', { pointerId: 4, clientX: 44, clientY: 55 });
    assert.equal(await flight.done, 'cancelled');
    const interrupted = Cesium.Cartesian3.clone(camera.positionWC);
    advance(scene, clock, 60);
    assert.ok(Cesium.Cartesian3.equalsEpsilon(camera.positionWC, interrupted, 1e-7));
    input.dispose();
    dispose();
  });
});

test('sub-threshold pointer motion does not cancel a flight', async () => {
  await withVirtualClock(async (clock) => {
    const { scene, port, dispose } = cameraHarness();
    const { input, document } = inputHarness(scene);
    const flight = port.flyTo(
      { lon: 40, lat: 20, height: 1_000_000 },
      { durationS: 0.25 },
    );
    document.dispatch('pointerdown', { pointerId: 2, clientX: 40, clientY: 55 });
    document.dispatch('pointermove', { pointerId: 2, clientX: 42, clientY: 55 });
    for (let i = 0; i < 30 && port.flying; i++) advance(scene, clock);
    assert.equal(await flight.done, 'complete');
    input.dispose();
    dispose();
  });
});

test('untrusted synthetic DOM events do not cancel an active flight', async () => {
  await withVirtualClock(async (clock) => {
    const { scene, port, dispose } = cameraHarness();
    const { input, document } = inputHarness(scene);
    const flight = port.flyTo(
      { lon: 15, lat: 8, height: 850_000 },
      { durationS: 0.25 },
    );
    document.dispatch('wheel', {
      isTrusted: false,
      clientX: 20,
      clientY: 20,
      deltaY: 80,
    });
    for (let i = 0; i < 30 && port.flying; i++) advance(scene, clock);
    assert.equal(await flight.done, 'complete');
    input.dispose();
    dispose();
  });
});

test('a multi-shot scene completes without input; dispose removes listeners', async () => {
  await withVirtualClock(async (clock) => {
    const { scene, port, dispose } = cameraHarness();
    const { input, document } = inputHarness(scene);
    const playable = {
      id: 'scene',
      shots: [{ id: 'shot-one' }, { id: 'shot-two' }],
    };
    const token = { cancelled: false };
    const result = await playSceneQueue(
      buildPlaybackQueue([playable], playable.id),
      {
        token,
        adapter: {
          ...Object.fromEntries(
            [
              'selectShot',
              'applyVisual',
              'applyLayers',
              'settle',
              'hold',
              'completeShot',
            ].map((phase) => [phase, () => {}]),
          ),
          travel: () => startAndFinish(scene, port, clock),
          releaseScene: () => true,
          complete() {},
        },
      },
    );
    assert.deepEqual(result, { status: 'completed', completedShots: 2 });
    assert.equal(token.cancelled, false);
    assert.ok(document.listenerCount() > 0);
    input.dispose();
    assert.equal(document.listenerCount(), 0);
    // Events after disposal cannot affect a new scripted flight.
    const flight = port.flyTo(
      { lon: -22, lat: -12, height: 900_000 },
      { durationS: 0.25 },
    );
    document.dispatch('wheel', { clientX: 10, clientY: 10, deltaY: 120 });
    for (let i = 0; i < 30 && port.flying; i++) advance(scene, clock);
    assert.equal(await flight.done, 'complete');
    dispose();
  });
});
