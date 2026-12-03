import { CallbackProperty, Cartesian2, Cartesian3, Color, EllipsoidalOccluder, LabelStyle, VerticalOrigin } from 'cesium';
import { surfaceDistance } from './sceneContent.js';

export function createContentLayer(viewer) {
  const owned = [];
  const occluder = new EllipsoidalOccluder(viewer.scene.globe.ellipsoid);
  return {
    render(items, start, visible = true) {
      for (const entity of owned) viewer.entities.remove(entity);
      owned.length = 0;
      const add = (spec) => owned.push(viewer.entities.add(spec));
      if (visible) for (const item of items) {
        const color = Color.fromCssColorString(item.color);
        const endpoint = item.points.at(-1);
        const ground = Cartesian3.fromDegrees(endpoint.lon, endpoint.lat);
        const frontFacing = new CallbackProperty(() => {
          occluder.cameraPosition = viewer.camera.positionWC;
          return occluder.isPointVisible(ground);
        }, false);
        const text = item.kind === 'measurement' ? `${item.title} · ${(surfaceDistance(...item.points) / 1000).toFixed(2)} km` : item.title;
        add({
          position: Cartesian3.fromDegrees(endpoint.lon, endpoint.lat, 5000),
          point: { show: frontFacing, pixelSize: 9, color, outlineColor: Color.BLACK, outlineWidth: 2 },
          label: { show: frontFacing, text, font: '15px sans-serif', fillColor: color, outlineColor: Color.BLACK, outlineWidth: 3,
            style: LabelStyle.FILL_AND_OUTLINE, verticalOrigin: VerticalOrigin.BOTTOM, pixelOffset: new Cartesian2(0, -12) },
          ...(item.kind === 'marker' ? {} : { polyline: {
            positions: Cartesian3.fromDegreesArrayHeights(item.points.flatMap((p) => [p.lon, p.lat, 3000])),
            width: item.kind === 'measurement' ? 2 : 4, material: color,
          } }),
        });
      }
      if (start) add({ position: Cartesian3.fromDegrees(start.lon, start.lat, 5000), point: { pixelSize: 12, color: Color.WHITE } });
      viewer.scene.requestRender();
    },
  };
}
