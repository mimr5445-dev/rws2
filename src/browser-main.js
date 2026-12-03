import { createGlobeEngine } from './engine.js';

const status = document.getElementById('status');
const show = (text) => { status.textContent = text; };

const engine = await createGlobeEngine({
  container: document.getElementById('globe'),
  imagery: [
    {
      kind: 'xyz',
      url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      tiling: 'webMercator',
      credit: { text: '© OpenStreetMap contributors' },
      maxLevel: 19,
    },
  ],
});

const { renderer } = engine;
const camera = renderer.camera;
const setView = (lon, lat, height, heading = 0, pitch = -90) => {
  camera.setView({
    destination: { lon, lat, height },
    orientation: { heading: heading * Math.PI / 180, pitch: pitch * Math.PI / 180, roll: 0 },
  });
};
setView(0, 20, 22000000);

window.globeEngine = engine;
window.testGlobe = {
  async run() {
    const results = [];
    const check = (name, fn) => {
      try { results.push({ name, value: fn() }); }
      catch (error) { results.push({ name, error: String(error?.message ?? error) }); }
    };
    check('contract', async () => {
      const { checkRendererShape } = await import('./render/contract/index.js');
      return checkRendererShape(renderer);
    });
    check('geodesy', async () => {
      const { fromDegrees, toLonLatH, WGS84 } = await import('./geo/ellipsoid.js');
      const p = fromDegrees(180, 90, 1000);
      const llh = toLonLatH(p);
      return { p, llh, radii: WGS84.radii };
    });
    check('scene', async () => {
      const { parseSceneDocument, stringifySceneDocument } = await import('./director/document.js');
      const doc = { version: 7, scenes: [{ id: 's', title: 'Test', anchors: [{ id: 'a', lat: 10, lon: 20, alt: 100, altitudeReference: 'ellipsoid' }], shots: [{ id: 'x', durationSec: 1, holdSec: 0, camera: { anchorId: 'a', heading: 0, pitch: -45, roll: 0 }, move: { from: { lat: 0, lon: 0, alt: 1000, altitudeReference: 'ellipsoid' }, easing: 'cubic-in-out' } }] }] };
      const parsed = parseSceneDocument(JSON.stringify(doc));
      const round = parseSceneDocument(stringifySceneDocument(parsed));
      let invalid = null;
      try { parseSceneDocument('{"version":99,"scenes":[]}'); } catch (e) { invalid = { name: e.name, message: e.message }; }
      return { equal: JSON.stringify(round) === JSON.stringify(parsed), invalid };
    });
    check('fly', async () => new Promise((resolve) => {
      camera.flyTo({ lon: 30, lat: 20, height: 50000 }, {
        orientation: { heading: 0.2, pitch: -0.7, roll: 0 },
        durationS: 1.2,
        onComplete: () => resolve({ pose: camera.pose(), flying: camera.flying() }),
        onCancel: () => resolve({ cancelled: true }),
      });
    }));
    const out = [];
    for (const { name, value, error } of results) {
      const resolved = typeof value?.then === 'function' ? await value : value;
      out.push({ name, value: resolved, error });
    }
    return out;
  },
};

await renderer.frame.renderOnce({ timeoutMs: 5000 }).catch(() => {});
show(`ready\ncontract: ${renderer.contractVersion} | capabilities: ${renderer.capabilities.size}\ncamera: ${JSON.stringify(camera.pose())}`);
