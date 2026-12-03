import { CallbackProperty, Cartesian2, Cartesian3, Color, EllipsoidalOccluder, LabelStyle, PolylineArrowMaterialProperty, SceneTransforms, VerticalOrigin } from 'cesium';
import { layoutLabels } from './labelLayout.js';
import { surfaceDistance } from './sceneContent.js';

export function createContentLayer(viewer) {
  const owned = [];
  const occluder = new EllipsoidalOccluder(viewer.scene.globe.ellipsoid);
  let labels = [], offsets = new Map();
  const measure = globalThis.document?.createElement?.('canvas')?.getContext?.('2d');
  if (measure) measure.font = '600 15px sans-serif';
  const offLayout = viewer.scene.preRender?.addEventListener?.(() => {
    const canvas = viewer.scene.canvas;
    if (!canvas) return;
    const anchors = [];
    for (const entry of labels) {
      if (!entry.frontFacing.getValue()) continue;
      const xy = SceneTransforms.worldToWindowCoordinates(viewer.scene, entry.position);
      if (xy) anchors.push({ id: entry.id, x: xy.x, y: xy.y, textWidth: entry.textWidth });
    }
    offsets = layoutLabels(anchors, canvas.clientWidth, canvas.clientHeight);
  });
  return {
    render(items, start, visible = true) {
      for (const entity of owned) viewer.entities.remove(entity);
      owned.length = 0; labels = []; offsets = new Map();
      const add = (spec) => owned.push(viewer.entities.add(spec));
      if (visible) for (const item of items) {
        const color = Color.fromCssColorString(item.color);
        const endpoint = ['circle', 'vehicle'].includes(item.kind) ? item.points[0] : item.points.at(-1);
        const ground = Cartesian3.fromDegrees(endpoint.lon, endpoint.lat);
        const frontFacing = new CallbackProperty(() => {
          occluder.cameraPosition = viewer.camera.positionWC;
          return occluder.isPointVisible(ground);
        }, false);
        const text = item.kind === 'measurement' ? `${item.title} · ${(surfaceDistance(...item.points) / 1000).toFixed(2)} km` : item.title;
        const position = Cartesian3.fromDegrees(endpoint.lon, endpoint.lat, item.kind === 'vehicle' ? 0 : 5000), id = labels.length;
        labels.push({ id, position, textWidth: measure?.measureText(text).width ?? text.length * 9, frontFacing });
        const labelOffset = new CallbackProperty(() => {
          const offset = offsets.get(id) ?? { x: 0, y: -14 };
          return new Cartesian2(offset.x, offset.y);
        }, false);
        add({
          position,
          ...(['arrow', 'vehicle'].includes(item.kind) ? {} : { point: { show: frontFacing, pixelSize: 11, color, outlineColor: Color.BLACK, outlineWidth: 2 } }),
          label: { show: frontFacing, text, font: '600 15px sans-serif', fillColor: Color.WHITE, outlineColor: Color.BLACK, outlineWidth: 2,
            showBackground: true, backgroundColor: Color.fromCssColorString('#071923').withAlpha(0.86), backgroundPadding: new Cartesian2(7, 4),
            style: LabelStyle.FILL_AND_OUTLINE, verticalOrigin: VerticalOrigin.BOTTOM, pixelOffset: labelOffset },
          ...(item.kind === 'vehicle' ? { model: { uri: '/scene-assets/quaternius-tank.glb', runAnimations: false, minimumPixelSize: 0, scale: 1 } } : item.kind === 'circle' ? { ellipse: {
            semiMajorAxis: surfaceDistance(...item.points), semiMinorAxis: surfaceDistance(...item.points),
            height: 3000, material: color.withAlpha(0.24), outline: true, outlineColor: color,
          } } : item.kind === 'marker' ? {} : { polyline: {
            positions: Cartesian3.fromDegreesArrayHeights(item.points.flatMap((p) => [p.lon, p.lat, 3000])),
            width: item.kind === 'measurement' ? 2 : item.kind === 'arrow' ? 18 : 4,
            material: item.kind === 'arrow' ? new PolylineArrowMaterialProperty(color) : color,
          } }),
        });
      }
      if (start) add({ position: Cartesian3.fromDegrees(start.lon, start.lat, 5000), point: { pixelSize: 12, color: Color.WHITE } });
      viewer.scene.requestRender();
    },
    destroy() { offLayout?.(); labels = []; offsets.clear(); for (const entity of owned) viewer.entities.remove(entity); owned.length = 0; viewer.scene.requestRender(); },
  };
}
