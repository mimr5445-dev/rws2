const DEFAULT_PALETTE = [
  '#315647',
  '#365d4b',
  '#3b624f',
  '#405d4d',
  '#345448',
  '#42624f',
];

const OCEAN = '#0a2030';
const GRATICULE = 'rgba(132, 177, 190, 0.18)';
const BORDER = 'rgba(206, 224, 204, 0.74)';

function assertTopology(topology, objectName) {
  if (topology?.type !== 'Topology' || !Array.isArray(topology.arcs))
    throw new TypeError('Expected a TopoJSON Topology with arcs');
  const object = topology.objects?.[objectName];
  if (!object) throw new TypeError(`TopoJSON object not found: ${objectName}`);
  return object;
}

function decodedArcs(topology) {
  const transform = topology.transform;
  const scale = transform?.scale ?? [1, 1];
  const translate = transform?.translate ?? [0, 0];
  return topology.arcs.map((arc) => {
    let x = 0;
    let y = 0;
    return arc.map((point) => {
      if (transform) {
        x += point[0];
        y += point[1];
        return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
      }
      return [point[0], point[1]];
    });
  });
}

function arcPoints(index, arcs) {
  const reversed = index < 0;
  const arc = arcs[reversed ? ~index : index];
  if (!arc) throw new RangeError(`TopoJSON arc index out of range: ${index}`);
  return reversed ? [...arc].reverse() : arc;
}

function stitchRing(indices, arcs) {
  const ring = [];
  for (const index of indices) {
    const points = arcPoints(index, arcs);
    ring.push(...(ring.length ? points.slice(1) : points));
  }
  return ring;
}

function decodeGeometry(geometry, arcs) {
  if (!geometry) return null;
  switch (geometry.type) {
    case 'Polygon':
      return {
        type: 'Polygon',
        coordinates: geometry.arcs.map((ring) => stitchRing(ring, arcs)),
      };
    case 'MultiPolygon':
      return {
        type: 'MultiPolygon',
        coordinates: geometry.arcs.map((polygon) =>
          polygon.map((ring) => stitchRing(ring, arcs)),
        ),
      };
    default:
      throw new TypeError(`Unsupported country geometry: ${geometry.type}`);
  }
}

/** Decode one TopoJSON geometry collection into a plain GeoJSON feature collection. */
export function decodeTopoJsonObject(topology, objectName = 'countries') {
  const object = assertTopology(topology, objectName);
  if (object.type !== 'GeometryCollection' || !Array.isArray(object.geometries))
    throw new TypeError(`${objectName} must be a TopoJSON GeometryCollection`);
  const arcs = decodedArcs(topology);
  return {
    type: 'FeatureCollection',
    features: object.geometries.map((geometry) => ({
      type: 'Feature',
      id: geometry.id ?? null,
      properties: { ...(geometry.properties ?? {}) },
      geometry: decodeGeometry(geometry, arcs),
    })),
  };
}

function boundsOf(rings) {
  let west = Infinity;
  let east = -Infinity;
  let south = Infinity;
  let north = -Infinity;
  for (const ring of rings) {
    for (const [lon, lat] of ring) {
      west = Math.min(west, lon);
      east = Math.max(east, lon);
      south = Math.min(south, lat);
      north = Math.max(north, lat);
    }
  }
  return { west, east, south, north };
}

function polygonsOf(featureCollection) {
  const polygons = [];
  for (const feature of featureCollection.features) {
    const geometry = feature.geometry;
    const members =
      geometry.type === 'Polygon'
        ? [geometry.coordinates]
        : geometry.type === 'MultiPolygon'
          ? geometry.coordinates
          : [];
    for (const rings of members) {
      if (!rings[0] || rings[0].length < 4) continue;
      polygons.push({
        rings,
        bounds: boundsOf(rings),
        id: String(feature.id ?? feature.properties?.name ?? polygons.length),
      });
    }
  }
  return polygons;
}

/** Cesium GeographicTilingScheme tile bounds in degrees. */
export function geographicTileBounds({ x, y, level }) {
  if (![x, y, level].every(Number.isInteger) || level < 0 || x < 0 || y < 0)
    throw new RangeError('Tile x, y and level must be non-negative integers');
  const columns = 2 ** (level + 1);
  const rows = 2 ** level;
  if (x >= columns || y >= rows) throw new RangeError('Tile is outside the tiling scheme');
  const width = 360 / columns;
  const height = 180 / rows;
  const west = -180 + x * width;
  const north = 90 - y * height;
  return { west, east: west + width, north, south: north - height };
}

function overlaps(a, b) {
  return a.east >= b.west && a.west <= b.east && a.north >= b.south && a.south <= b.north;
}

function paletteColor(id, palette) {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i++) hash = Math.imul(hash ^ id.charCodeAt(i), 16777619);
  return palette[(hash >>> 0) % palette.length];
}

function tracePolygon(ctx, rings, bounds, size) {
  const width = bounds.east - bounds.west;
  const height = bounds.north - bounds.south;
  if (!(width > 0 && height > 0)) return false;
  ctx.beginPath();
  for (const ring of rings) {
    if (ring.length < 3) continue;
    ring.forEach(([lon, lat], index) => {
      const x = ((lon - bounds.west) / width) * size;
      const y = ((bounds.north - lat) / height) * size;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
  }
  return true;
}

function drawGraticule(ctx, bounds, size) {
  const width = bounds.east - bounds.west;
  const height = bounds.north - bounds.south;
  ctx.beginPath();
  for (let lon = Math.ceil(bounds.west / 30) * 30; lon <= bounds.east; lon += 30) {
    const x = ((lon - bounds.west) / width) * size;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
  }
  for (let lat = Math.ceil(bounds.south / 30) * 30; lat <= bounds.north; lat += 30) {
    const y = ((bounds.north - lat) / height) * size;
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
  }
  ctx.strokeStyle = GRATICULE;
  ctx.lineWidth = 0.55;
  ctx.stroke();
}

/** Create a local canvas imagery painter from decoded, static country polygons. */
export function createEarthTilePainter(featureCollection, {
  palette = DEFAULT_PALETTE,
  ocean = OCEAN,
  border = BORDER,
  grid = true,
  transparent = false,
} = {}) {
  if (featureCollection?.type !== 'FeatureCollection' || !Array.isArray(featureCollection.features))
    throw new TypeError('Expected a GeoJSON FeatureCollection');
  const polygons = polygonsOf(featureCollection);
  if (!polygons.length) throw new TypeError('The country pack contains no polygons');

  return function drawTile(tile, canvas) {
    const ctx = canvas?.getContext?.('2d');
    if (!ctx) throw new TypeError('Earth pack needs a 2D canvas context');
    const size = canvas.width;
    const bounds = geographicTileBounds(tile);
    ctx.clearRect(0, 0, size, size);
    if (!transparent) { ctx.fillStyle = ocean; ctx.fillRect(0, 0, size, size); }
    if (grid) drawGraticule(ctx, bounds, size);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, size, size);
    ctx.clip();
    for (const polygon of polygons) {
      if (!overlaps(polygon.bounds, bounds)) continue;
      if (!tracePolygon(ctx, polygon.rings, bounds, size)) continue;
      if (!transparent) { ctx.fillStyle = paletteColor(polygon.id, palette); ctx.fill('evenodd'); }
      ctx.strokeStyle = border;
      ctx.lineWidth = 0.58;
      ctx.stroke();
    }
    ctx.restore();
  };
}

export function createEarthStarter(topology) {
  const countries = decodeTopoJsonObject(topology, 'countries');
  return {
    countries,
    drawTile: createEarthTilePainter(countries),
    drawBorders: createEarthTilePainter(countries, { transparent: true, grid: false, border: 'rgba(246, 244, 229, 0.68)' }),
    countryCount: countries.features.length,
  };
}
