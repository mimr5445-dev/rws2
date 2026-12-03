// Static generalized geography only; not an authoritative border lookup.
function unwrapRing(ring) {
  const out = [];
  for (const [longitude, latitude] of ring) {
    let lon = longitude;
    if (out.length) {
      while (lon - out.at(-1)[0] > 180) lon -= 360;
      while (lon - out.at(-1)[0] < -180) lon += 360;
    }
    out.push([lon, latitude]);
  }
  return out;
}

function inRing(lon, lat, raw) {
  const ring = unwrapRing(raw);
  if (!ring.length) return false;
  const center = ring.reduce((sum, p) => sum + p[0], 0) / ring.length;
  lon += 360 * Math.round((center - lon) / 360);
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi)
      inside = !inside;
  }
  return inside;
}

export function countryPolygons(feature) {
  const g = feature?.geometry;
  return g?.type === 'Polygon' ? [g.coordinates] : g?.type === 'MultiPolygon' ? g.coordinates : [];
}

export function countryAt(countries, lon, lat) {
  if (!Number.isFinite(lon) || !Number.isFinite(lat) || Math.abs(lat) > 90) return null;
  return countries.features.find((feature) => countryPolygons(feature).some(
    (rings) => inRing(lon, lat, rings[0]) && !rings.slice(1).some((hole) => inRing(lon, lat, hole)),
  )) ?? null;
}

// Frame the largest component, avoiding a worldwide camera extent for overseas islands.
export function countryViewBounds(feature) {
  let best = null, bestArea = -1;
  for (const rings of countryPolygons(feature)) {
    const ring = unwrapRing(rings[0]);
    if (!ring.length) continue;
    const xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]);
    const west = Math.min(...xs), east = Math.max(...xs);
    const south = Math.min(...ys), north = Math.max(...ys);
    let area = 0;
    for (let i = 1; i < ring.length; i++) area += ring[i - 1][0] * ring[i][1] - ring[i][0] * ring[i - 1][1];
    if (Math.abs(area) > bestArea) {
      bestArea = Math.abs(area);
      const padding = Math.max(1, Math.max(east - west, north - south) * 0.18);
      best = { west: west - padding, east: east + padding, south: Math.max(-89, south - padding), north: Math.min(89, north + padding) };
    }
  }
  return best;
}
