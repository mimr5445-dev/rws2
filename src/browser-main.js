import { reliefAvailable, mountMapStyle } from './offline/mapStyle.js';
import { createProjectStore } from './offline/projectStore.js';
import { mountProjectPanel } from './offline/projectPanel.js';
import { mountVideoExport } from './offline/videoExport.js';
import { mountStillExport } from './offline/stillExport.js';
import { createContentLayer } from './offline/contentLayer.js';
import { mountContentPanel } from './offline/contentPanel.js';
import { mountCountrySearch } from './offline/countrySearch.js';
import { mountToolsPanel } from './offline/toolsPanel.js';
import { mountBookmarkPanel } from './offline/bookmarkPanel.js';
import { BoundingSphere, Color, Cartesian3, Cartographic, HeadingPitchRange, Math as CesiumMath, Rectangle, ScreenSpaceEventHandler, ScreenSpaceEventType } from 'cesium';
import { countryAt, countryPolygons, countryViewBounds } from './offline/countrySelection.js';
import { createGlobeEngine, cesiumViewerOf } from './engine.js';
import { createEarthStarter } from './offline/earthStarter.js';

const PACK_ROOT = '/data-packs/earth-starter';
const status = document.getElementById('status');
const toolsPanel = mountToolsPanel();
const setStatus = (text) => { status.textContent = text; };

try {
  setStatus('Loading local Earth pack…');
  const [manifestResponse, topologyResponse, reliefReady] = await Promise.all([
    fetch(`${PACK_ROOT}/manifest.json`),
    fetch(`${PACK_ROOT}/countries-50m.json`),
    reliefAvailable(),
  ]);
  if (!manifestResponse.ok || !topologyResponse.ok)
    throw new Error('The local Earth data pack could not be read.');
  const manifest = await manifestResponse.json();
  const topology = await topologyResponse.json();
  const earth = createEarthStarter(topology);
  document.getElementById('credit').textContent = manifest.credits;

  const engine = await createGlobeEngine({
    container: document.getElementById('globe'),
    imagery: [
      { kind: 'canvas', tiling: 'geographic', minLevel: 0, maxLevel: 8, tileSize: 256, drawTile: earth.drawTile, credit: { text: manifest.credits } },
    ],
    terrain: { kind: 'ellipsoid' },
  });

  const { renderer } = engine;
  const camera = renderer.camera;
  // Start with the complete globe centered on the region, rather than a cropped default view.
  camera.setView({ destination: { lon: 44, lat: 15, height: 23_500_000 }, orientation: { heading: 0, pitch: -Math.PI / 2, roll: 0 } });
  const projectStore = createProjectStore({
    getItem: (key) => localStorage.getItem(key), setItem: (key, value) => localStorage.setItem(key, value),
  });
  let content;
  const playback = mountBookmarkPanel(camera, { beforePlay: () => content?.cancel(), onShot: (shot) => content?.previewShot(shot), onPlaybackEnd: () => content?.clearPreview(), projectStore });
  const viewer = cesiumViewerOf(renderer);
  const political = engine.imagery[0];
  let relief, borders;
  if (reliefReady) {
    // Register error handling before raster requests can settle; political layer is an offline fallback.
    relief = renderer.globe.imagery.add({ kind: 'xyz', url: '/cesium/Assets/Textures/NaturalEarthII/{z}/{x}/{reverseY}.jpg', tiling: 'geographic', minLevel: 0, maxLevel: 2, tileSize: 256, credit: { text: manifest.credits } });
    borders = renderer.globe.imagery.add({ kind: 'canvas', tiling: 'geographic', minLevel: 0, maxLevel: 8, tileSize: 256, drawTile: earth.drawBorders });
    relief.lower(); borders.lower();
  }
  mountMapStyle(projectStore, { relief, borders, political }, () => playback.stop(), reliefReady);
  toolsPanel.observeScene(viewer);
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

  const contentLayer = createContentLayer(viewer);
  content = mountContentPanel(contentLayer, () => playback.stop(), projectStore, (point) => {
    viewer.camera.flyToBoundingSphere(new BoundingSphere(Cartesian3.fromDegrees(point.lon, point.lat, 3), 8),
      { offset: new HeadingPitchRange(0, -Math.PI / 4, 55), duration: 1.5 });
  });
  mountStillExport(renderer, viewer, manifest.credits, () => { playback.stop({ keepPreview: true }); content.cancel(); });
  mountVideoExport(renderer, viewer, manifest.credits, playback, projectStore);
  const selectionName = document.getElementById('country-name');
  const focusButton = document.getElementById('focus-country');
  const selectedOutlines = [];
  let selectedCountry = null;
  const clearSelection = () => {
    for (const entity of selectedOutlines) viewer.entities.remove(entity);
    selectedOutlines.length = 0;
    selectedCountry = null;
    selectionName.textContent = 'اختر دولة';
    focusButton.disabled = true;
    viewer.scene.requestRender();
  };
  const selectCountry = (feature) => {
    playback.stop();
    content.cancel();
    clearSelection();
    if (!feature) return;
    selectedCountry = feature;
    selectionName.textContent = feature.properties.name || String(feature.id);
    focusButton.disabled = false;
    for (const rings of countryPolygons(feature)) {
      for (const ring of rings) {
        selectedOutlines.push(viewer.entities.add({
          polyline: {
            positions: Cartesian3.fromDegreesArrayHeights(ring.flatMap(([lon, lat]) => [lon, lat, 2500])),
            width: 3,
            material: Color.fromCssColorString('#ffe39a'),
          },
        }));
      }
    }
    viewer.scene.requestRender();
  };
  const selectionInput = new ScreenSpaceEventHandler(viewer.scene.canvas);
  for (const eventType of [ScreenSpaceEventType.LEFT_DOWN, ScreenSpaceEventType.RIGHT_DOWN, ScreenSpaceEventType.MIDDLE_DOWN, ScreenSpaceEventType.WHEEL, ScreenSpaceEventType.PINCH_START])
    selectionInput.setInputAction(() => playback.stop(), eventType);
  selectionInput.setInputAction(({ position }) => {
    const point = viewer.camera.pickEllipsoid(position, viewer.scene.globe.ellipsoid);
    if (!point) { if (!content.handleClick(null)) clearSelection(); return; }
    const geographic = Cartographic.fromCartesian(point);
    const location = { lon: CesiumMath.toDegrees(geographic.longitude), lat: CesiumMath.toDegrees(geographic.latitude) };
    if (content.handleClick(location)) return;
    selectCountry(countryAt(earth.countries, location.lon, location.lat));
  }, ScreenSpaceEventType.LEFT_CLICK);
  focusButton.addEventListener('click', () => {
    playback.stop();
    if (!selectedCountry) return;
    const bounds = countryViewBounds(selectedCountry);
    if (!bounds) return;
    viewer.camera.flyTo({
      destination: Rectangle.fromDegrees(bounds.west, bounds.south, bounds.east, bounds.north),
      duration: 1.4,
    });
  });
  mountProjectPanel(projectStore, () => { playback.stop(); content.cancel(); camera.cancelFlight(); clearSelection(); });
  mountCountrySearch(earth.countries, selectCountry);
  document.getElementById('clear-country').addEventListener('click', clearSelection);
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) {
      if (!selectionInput.isDestroyed()) selectionInput.destroy();
      contentLayer.destroy();
    }
  });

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
      orientation: { heading: 0, pitch: -Math.PI / 2, roll: 0 },
    },
  );
  document.getElementById('world-view').addEventListener('click', () => { playback.stop(); content.cancel(); void worldView(); });
  document.getElementById('sanaa-view').addEventListener('click', () => { playback.stop(); content.cancel(); void sanaaView(); });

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
  setStatus('');
} catch (error) {
  console.error('[Offline Earth] Startup failed:', error);
  setStatus(`تعذّر تشغيل الكرة الأرضية: ${error?.message ?? error}`);
  status.hidden = false;
  toolsPanel.open();
  throw error;
}
