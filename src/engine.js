/**
 * globe-engine: the reusable WGS84 globe, camera and scene engine extracted
 * from God's Eye View.
 *
 * The public surface is intentionally explicit:
 *
 * - `geo` — Cesium-free WGS84/geodesy/vector/quaternion/celestial math.
 * - `camera` — the renderer contract's camera path and geographic flight
 *   helpers (transitions, orbit, lookAt, follow, cancellation).
 * - `scenes` — scene-document validation, anchors, shots, explicit moves,
 *   playback/seek/replay and an injectable playback adapter.
 * - `renderers` — the Cesium adapter and its contract.
 * - `imagery`/`terrain` — independent provider factories and specs.
 *
 * Nothing here imports a city, vehicle, aircraft, ship, military, CCTV,
 * news, weather, radio, voice, OpenAI, place-search or intelligence dataset.
 * Future overlays attach through the renderer contract's `draw` port and
 * the engine's `createOverlayLayer()` helper, not by editing core modules.
 */

import {
  cesiumRenderer,
  createCesiumRendererPlugin,
  cesiumViewerOf,
} from './render/cesium/appRenderer.js';

export * as geo from './geo/index.js';
export {
  fromDegrees,
  fromRadians,
  toLonLatH,
  toCartographicRadians,
  geodeticSurfaceNormal,
  rayEllipsoid,
  WGS84,
  ellipsoidOf,
  offsetEllipsoid,
} from './geo/ellipsoid.js';
export {
  eastNorthUp,
  framePoint,
  inverseFramePoint,
  frameVector,
  inverseFrameVector,
} from './geo/frames.js';
export { toDegrees, toRadians } from './geo/vector.js';
export { geodesicAt } from './geo/geodesic.js';
export { horizonFrom } from './geo/horizon.js';
export {
  greatCircleKm,
  greatCircleMeters,
  initialBearingRad,
  destinationPoint,
  EARTH_RADIUS_M,
} from './geoDistance.js';
export {
  clusterScreenPoints,
} from './geo/screenCluster.js';
export {
  buildStarVertices,
  starAppearance,
  starBrightness,
  raDecToUnitVector,
  bvToRgb,
  bvToTemperature,
} from './sky/stars.js';
export { STAR_CATALOGUE_URL, MILKY_WAY_FACE_URLS, MILKY_WAY_INTENSITY } from './sky/assets.js';

// Renderer contract and Cesium adapter.
export {
  CONTRACT_VERSION,
  CAPABILITIES,
  PORTS,
  checkRendererShape,
} from './render/contract/index.js';
export { cesiumRenderer, createCesiumRendererPlugin, cesiumViewerOf };
export { createCesiumSceneRenderer, pointerFeedOf } from './render/cesium/sceneRenderer.js';
export { createCesiumPorts, cesiumCapabilities } from './render/cesium/ports.js';
export { bindRenderer, rendererOf, cameraOf, findCamera, findFrame, findGlobe, findDraw, findQuery, frameOf } from './render/rendererOf.js';
export { createStubRenderer } from './render/stub/index.js';

// Imagery and terrain providers: each is independent of the other.
export { createOsmImagery, createEsriImagery, createIonImagery, ESRI_ATTRIBUTION_HTML } from './render/cesium/mapImagery.js';
export {
  createWorldTerrain,
  createKeylessTerrain,
  createKeylessTerrainResource,
  KEYLESS_TERRAIN_URL,
} from './render/cesium/mapTerrain.js';
export {
  loadPhotorealisticTileset,
  createGoogleDirectTileset,
  createGoogleTokenTileset,
  createGoogleIonTileset,
  photorealCacheBudget,
  selectMapStartupRoute,
} from './render/cesium/google3d.js';
export { globeMapEngine } from './maps/globeEngine.js';
export { provideMapEngine, mapEngine, mapEngineFor } from './maps/engine.js';
export { createTerrainRetryPolicy } from './maps/terrainRetry.js';

// Geographic camera and cinematic transitions.
export { START_VIEW, applyStartView } from './camera.js';
export {
  APPROACH,
  easeInOutCubic,
  turnToLevel,
  decadesBetween,
  straightRoute,
  cameraDriver,
  globeFlight,
} from './globeFlight.js';
export {
  GLOBE_JUMP,
  globeJumpFlight,
  globeJumpLanded,
  globeJumpActive,
  stopGlobeJump,
  startGlobeJump,
  lookAtPose,
} from './globeJump.js';
export { OrbitController } from './orbit.js';
export {
  createCameraMotion,
} from './scenes/cameraMotion.js';
export {
  globeFrameShare,
  globeOutOfFrame,
  lookedPose,
  lookAngleWithinFrame,
  lookStepLosesGlobe,
  isFreeGlobeCamera,
  FREE_LOOK_MAX_HEIGHT_METERS,
  MIN_GLOBE_FRAME_SHARE,
} from './globeInView.js';
export {
  approachValue,
  routeRampFraction,
  routeSpeedProfile,
  routeAltitudeOffsetM,
  routeEyeHeightM,
  routeFloorHoldM,
  ROUTE_CINEMA,
  signedTurnRad,
  routeCorridorCells,
  routeColdSeedFloorM,
  probeMeshFloorM,
  createRouteFlight,
  advanceRouteFlight,
  manualCameraInputCount,
  interruptCameraMotionIfActive,
  interruptCameraMotion,
  getActiveCameraMotion,
  rotateGlobe,
  interruptGlobeRotation,
  initCameraVerbs,
  moveCameraArgsError,
  moveCamera,
  adjustOrbitRange,
  flyRoute,
} from './cameraVerbs.js';
export {
  GLOBE_VIEW,
  flyToGlobeView,
  flyToLandmark,
  flyToPickedPlace,
  geocodeNavigationMode,
  regionFramingPlan,
  placeFramingViewport,
  pickedPlaceFraming,
  PLACE_VIEWPORT_MAX_SPAN_KM,
  PLACE_ANCHOR_OFFSET_RATIO,
  REGION_SWATH_SPAN_KM,
} from './locations.js';
export {
  ORBITAL_ZOOM_LADDER,
  ORBITAL_DEFAULT_ZOOM,
  ORBITAL_BASE_FOV_LEO_RAD,
  ORBITAL_ZOOM_TRANSITION_MS,
  ORBITAL_SETTLE_MAX_MS,
  ORBITAL_SETTLE_BLUR_PX,
  nextOrbitalZoom,
  previousOrbitalZoom,
  viewWidthKm,
  orbitalMaxZoom,
  sensorSwathZoom,
  earthAngularRadiusRad,
  orbitalBaseFovRad,
  fovForZoom,
  footprintWidthKm,
  nadirOrientation,
  zoomTransitionProgress,
  zoomTransitionBlurPx,
  interpolateZoomFov,
  zoomTransitionState,
  zoomSettleHolding,
  offNadirAngleDeg,
  offNadirCentreMeetsEarth,
  offNadirSwathScale,
  offNadirOrientation,
  wheelZoomStep,
  groundTrackAhead,
  imageryLevelForView,
  tilesForPoints,
  centreLinesFirst,
} from './cockpitOrbital.js';
export {
  createRenderPace,
  createScreenSpeed,
  paceHzForSpeed,
  PACE_STEP_PX,
  PACE_MIN_HZ,
  PACE_MAX_HZ,
} from './renderPace.js';
export {
  installRenderGovernor,
  uninstallRenderGovernor,
  holdContinuousRender,
  releaseContinuousRender,
  governorRequestRender,
  getRenderGovernorDiagnostics,
  setFrameRateCap,
  frameRateCap,
  DEFAULT_FRAME_RATE,
  FOLLOW_FRAME_RATE,
} from './renderGovernor.js';
export {
  heightsOf,
} from './queries/heights.js';

// Scene documents, anchors, shots, playback/replay/seek.
export {
  SCENE_DOCUMENT_VERSION,
  SCENE_DOCUMENT_LIMITS,
  SceneDocumentError,
  parseSceneDocument,
  validateSceneDocument,
  stringifySceneDocument,
} from './director/document.js';
export {
  resolveCameraPose,
  resolveCameraMove,
  sampleCameraMove,
} from './director/camera.js';
export {
  sceneTimingForShot,
  sceneSeekState,
  cameraAtProgress,
} from './director/timeline.js';
export {
  buildPlaybackQueue,
  playSceneQueue,
  createPlaybackClock,
  createAssetDirectorySource,
  createDataPackSession,
  validateDataPack,
  PACK_LIMITS,
  createInteractionSession,
  parseSceneShare,
  readSceneShare,
  createSceneBundle,
  createBundleAssets,
  describeSceneShare,
  editSceneDetails,
  selectSceneDocument,
} from './director/playback.js';
export {
  createScenePlaybackAdapter,
} from './scenes/playbackAdapter.js';
export {
  SCENE_TRACKING_PARAM_KEYS,
  stripSceneTrackingParams,
  sceneLayerPlan,
} from './scenes/scenePolicy.js';
export { STORY_TAGS, STORY_TAG_LIMIT, isStoryTagList } from './scenes/storyTags.js';
export {
  STORY_THUMB_WIDTH,
  STORY_THUMB_HEIGHT,
  STORY_THUMB_MAX_LENGTH,
  isStoryThumb,
  centreCrop,
  encodeStoryThumb,
  captureStoryThumb,
} from './scenes/storyThumb.js';
export {
  centreCrop as storyThumbCentreCrop,
} from './scenes/storyThumb.js';

/**
 * Independent overlay boundary. A layer receives the renderer's `draw` and
 * `query` ports plus a registration object; it returns an idempotent
 * dispose. The core does not need to know the layer's data source.
 *
 * @param {object} renderer A renderer created by `createGlobeEngine`.
 * @param {(context: object) => (void|(() => void)|{dispose?: () => void})} setup
 * @param {{id?: string}} [options]
 * @returns {() => void} dispose
 */
export function createOverlayLayer(renderer, setup, { id = 'overlay' } = {}) {
  if (!renderer?.draw || !renderer?.query)
    throw new TypeError('An overlay needs a renderer with draw and query ports');
  if (typeof setup !== 'function')
    throw new TypeError('Overlay setup must be a function');
  let disposed = false;
  const owned = new Set();
  const context = Object.freeze({
    id,
    renderer,
    draw: renderer.draw,
    query: renderer.query,
    frame: renderer.frame,
    globe: renderer.globe,
    camera: renderer.camera,
    input: renderer.input,
    effects: renderer.effects,
    own(dispose) {
      if (typeof dispose === 'function') owned.add(dispose);
      return dispose;
    },
  });
  const result = setup(context);
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    if (typeof result === 'function') result();
    else result?.dispose?.();
    for (const stop of [...owned].reverse()) {
      try {
        stop();
      } catch {
        // A layer's teardown must not break the engine.
      }
    }
    owned.clear();
  };
  if (typeof renderer.on === 'function') {
    const off = renderer.on('error', () => {});
    owned.add(off);
  }
  return dispose;
}

/**
 * Create a standalone globe engine. The renderer is the normal Cesium
 * application renderer, so the working renderer contract and Cesium path
 * are preserved. Imagery, terrain, photoreal and overlays are all optional
 * and independently replaceable.
 *
 * @param {object} options
 * @param {HTMLElement} options.container Globe container.
 * @param {Array<object>} [options.imagery=[]] Independent imagery specs.
 * @param {object|null} [options.terrain=null] Terrain spec (null ellipsoid).
 * @param {object|null} [options.photoreal=null] Opt-in photoreal base.
 * @param {object} [options.sky] Initial sky settings.
 * @param {object} [options.credentials] Optional provider credentials.
 * @param {AbortSignal} [options.signal]
 * @param {number} [options.msaa=4]
 * @param {number} [options.time] Scene epoch milliseconds.
 * @param {{now: () => number, date: () => number}} [options.clock]
 * @param {object} [options.renderer] An already-created contract renderer;
 *   the engine assumes ownership and destroys it with this facade.
 * @param {object} [options.plugin] A renderer plugin used instead of Cesium.
 *   Pass this or `renderer`, never both.
 * @returns {Promise<{renderer: object, imagery: object[], setImagery: Function,
 *   setTerrain: Function, setPhotoreal: Function, setSky: Function,
 *   addOverlay: Function, whenSettled: Function, destroy: Function}>}
 */
export async function createGlobeEngine({
  container,
  imagery = [],
  terrain = null,
  photoreal = null,
  sky = undefined,
  credentials = {},
  signal = undefined,
  msaa = 4,
  time = undefined,
  clock = undefined,
  cameraController = undefined,
  renderer: providedRenderer = undefined,
  plugin = undefined,
} = {}) {
  if (!container)
    throw new TypeError('createGlobeEngine needs a container element');
  if (providedRenderer && plugin)
    throw new TypeError('Pass either renderer or plugin, not both');
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) abort();
  else signal?.addEventListener('abort', abort, { once: true });
  controller.signal.addEventListener(
    'abort',
    () => signal?.removeEventListener('abort', abort),
    { once: true },
  );
  const renderer = providedRenderer ?? (await (plugin ?? cesiumRenderer).create({
    container,
    signal: controller.signal,
    googleApiKey: credentials.googleApiKey,
    googleTokens: credentials.googleTokens,
    worldDataToken: credentials.worldDataToken,
    msaa,
    ...(sky ? { sky } : {}),
    ...(Number.isFinite(time) ? { time } : {}),
    ...(clock ? { clock } : {}),
    ...(cameraController ? { cameraController } : {}),
  }));
  if (providedRenderer && sky) renderer.globe.sky.set(sky);
  const layers = [];
  const addLayer = (spec) => {
    const layer = renderer.globe.imagery.add(spec);
    layers.push(layer);
    return layer;
  };
  const base = { imagery, terrain, ...(photoreal !== null ? { photoreal } : {}) };
  const baseStatus = await renderer.globe.setBase(base);
  if (baseStatus?.imagery?.length) layers.push(...baseStatus.imagery);
  // The Cesium adapter inherits the application viewer's hidden-globe
  // default; a standalone engine must explicitly present its globe surface.
  renderer.globe.setGlobeVisible(true);
  const api = {
    renderer,
    imagery: layers,
    setImagery: async (specs = []) => {
      for (const layer of layers.splice(0)) layer.remove();
      for (const spec of specs) addLayer(spec);
      return renderer.whenSettled({ timeoutMs: 15000 });
    },
    async setTerrain(spec = null) {
      await renderer.globe.setTerrain(spec);
      return renderer.whenSettled({ timeoutMs: 15000 });
    },
    async setPhotoreal(spec = null) {
      return renderer.globe.setPhotoreal(spec);
    },
    setSky(settings) {
      renderer.globe.sky.set(settings);
    },
    addOverlay(setup, options) {
      return createOverlayLayer(renderer, setup, options);
    },
    whenSettled: (options) => renderer.whenSettled(options),
    baseStatus,
    destroy() {
      signal?.removeEventListener('abort', abort);
      if (!controller.signal.aborted) controller.abort();
      renderer.destroy();
    },
  };
  return api;
}

export default createGlobeEngine;
