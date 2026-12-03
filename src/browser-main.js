import { Color } from 'cesium';
import { createGlobeEngine, cesiumViewerOf } from './engine.js';
import { createEarthStarter } from './offline/earthStarter.js';

const PACK_ROOT = '/data-packs/earth-starter';
const status = document.getElementById('status');
const setStatus = (text) => { status.textContent = text; };

try {
  setStatus('Loading local Earth pack…');
  const [manifestResponse, topologyResponse] = await Promise.all([
    fetch(`${PACK_ROOT}/manifest.json`),
    fetch(`${PACK_ROOT}/countries-50m.json`),
  ]);
  if (!manifestResponse.ok || !topologyResponse.ok)
    throw new Error('The local Earth data pack could not be read.');
  const manifest = await manifestResponse.json();
  const topology = await topologyResponse.json();
  const earth = createEarthStarter(topology);
  document.getElementById('credit').textContent = manifest.credits;

  const engine = await createGlobeEngine({
    container: document.getElementById('globe'),
    imagery: [{
      kind: 'canvas',
      tiling: 'geographic',
      minLevel: 0,
      maxLevel: 8,
      tileSize: 256,
      drawTile: earth.drawTile,
      credit: { text: manifest.credits },
    }],
    terrain: { kind: 'ellipsoid' },
  });

  const { renderer } = engine;
  const camera = renderer.camera;
  const viewer = cesiumViewerOf(renderer);
  viewer.scene.backgroundColor = Color.fromCssColorString('#030914');
  viewer.scene.globe.baseColor = Color.fromCssColorString('#0a2030');
  // Keep the starter map independent of altitude-sensitive atmospheric
  // scattering. Reintroduce cinematic atmosphere only after visual validation.
  viewer.scene.globe.showGroundAtmosphere = false;
  if (viewer.scene.skyAtmosphere) viewer.scene.skyAtmosphere.show = false;
  viewer.scene.fog.enabled = false;
  // This explanatory basemap must remain readable regardless of scene time.
  // Solar lighting can put the initial camera on a nearly black night side.
  viewer.scene.globe.enableLighting = false;

  const worldView = () => camera.flyTo(
    { lon: 0, lat: 17, height: 23_500_000 },
    {
      durationS: 1.1,
      orientation: { heading: 0, pitch: -Math.PI / 2, roll: 0 },
    },
  );
  const sanaaView = () => camera.flyTo(
    { lon: 44.2075, lat: 15.3694, height: 5_400_000 },
    {
      durationS: 1.6,
      orientation: { heading: 0.12, pitch: -0.72, roll: 0 },
    },
  );
  document.getElementById('world-view').addEventListener('click', () => void worldView());
  document.getElementById('sanaa-view').addEventListener('click', () => void sanaaView());

  window.globeEngine = engine;
  window.offlineEarthPack = {
    id: manifest.id,
    version: manifest.version,
    countryCount: earth.countryCount,
    networkRequired: false,
    terrain: 'ellipsoid (no elevation tiles in v0.1.0)',
  };
  window.testGlobe = {
    async run() {
      const { checkRendererShape } = await import('./render/contract/index.js');
      return [
        { name: 'renderer-contract', value: checkRendererShape(renderer) },
        { name: 'offline-earth-pack', value: window.offlineEarthPack },
        { name: 'camera', value: camera.pose() },
      ];
    },
  };

  await renderer.frame.renderOnce({ timeoutMs: 5000 }).catch(() => {});
  setStatus(
    `EARTH STAGE  /  ${manifest.version}\n` +
    `${earth.countryCount} local country geometries · generalized 1:50m data\n` +
    'Local canvas basemap · ellipsoid only, no elevation tiles\n' +
    'Drag to rotate · wheel to zoom · right-drag to tilt',
  );
} catch (error) {
  console.error('[Offline Earth] Startup failed:', error);
  setStatus(`Offline Earth could not start\n${error?.message ?? error}`);
  throw error;
}
