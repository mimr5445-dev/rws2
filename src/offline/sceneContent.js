import { geodesicInverse } from '../geo/geodesic.js';
export const CONTENT_KEY = 'rws2.scene-content.v1';
export const MAX_ITEMS = 100;
export const MAX_CONTENT_BYTES = 128000;
export const MIN_CIRCLE_RADIUS_M = 100;
export const MAX_CIRCLE_RADIUS_M = 1_000_000;

export function scenePoint(point) {
  if (!Number.isFinite(point?.lon) || !Number.isFinite(point?.lat) || Math.abs(point.lon) > 180 || Math.abs(point.lat) > 90)
    throw new Error('إحداثيات غير صالحة.');
  return { lon: point.lon, lat: point.lat };
}

export function contentItem(item) {
  if (!item || !['marker', 'route', 'measurement', 'arrow', 'circle', 'vehicle'].includes(item.kind) ||
      typeof item.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(item.id) ||
      typeof item.title !== 'string' || !item.title.trim() || item.title.trim().length > 80 ||
      typeof item.color !== 'string' || !/^#[a-fA-F0-9]{6}$/.test(item.color) ||
      !Array.isArray(item.points) || item.points.length !== (['marker', 'vehicle'].includes(item.kind) ? 1 : 2))
    throw new Error('عنصر مشهد غير صالح.');
  const result = { id: item.id, kind: item.kind, title: item.title.trim(), color: item.color, points: item.points.map(scenePoint) };
  if (!['marker', 'vehicle'].includes(item.kind)) {
    const distance = surfaceDistance(...result.points);
    if (item.kind === 'arrow' && distance < 1) throw new Error('اختر نقطتين مختلفتين للسهم.');
    if (item.kind === 'circle' && (distance < MIN_CIRCLE_RADIUS_M || distance > MAX_CIRCLE_RADIUS_M))
      throw new Error('نصف قطر النطاق من 100 متر إلى 1000 كم.');
  }
  return result;
}

// WGS84 inverse surface distance, not terrain-following or travel distance.
// Vincenty has no reliable answer for some nearly antipodal pairs: reject explicitly.
export function surfaceDistance(from, to) {
  const a = scenePoint(from), b = scenePoint(to), r = Math.PI / 180;
  const cosine = Math.sin(a.lat * r) * Math.sin(b.lat * r) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lon - a.lon) * r);
  // Conservative exclusion around the antipode, before Vincenty's iteration.
  if (cosine < Math.cos(179 * r)) throw new Error('النقطتان شبه متقابلتين؛ اختر مسارًا أقصر من 179 درجة.');
  const distance = geodesicInverse(a.lon * r, a.lat * r, b.lon * r, b.lat * r).distance;
  if (!Number.isFinite(distance)) throw new Error('تعذّر قياس هاتين النقطتين؛ اختر نقطتين غير متقابلتين على الأرض.');
  return distance;
}

export function serializeContent(items) {
  if (!Array.isArray(items) || items.length > MAX_ITEMS) throw new Error('الحد الأقصى 100 عنصر.');
  const normalized = items.map(contentItem);
  if (new Set(normalized.map((item) => item.id)).size !== normalized.length) throw new Error('معرّفات العناصر مكررة.');
  return JSON.stringify({ format: 'rws2-scene-content', version: 1, items: normalized }, null, 2);
}

export function parseContent(text) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).length > MAX_CONTENT_BYTES) throw new Error('ملف العناصر أكبر من الحد المسموح.');
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('ملف JSON غير صالح.'); }
  if (data?.format !== 'rws2-scene-content' || data.version !== 1) throw new Error('صيغة ملف العناصر غير مدعومة.');
  return JSON.parse(serializeContent(data.items)).items;
}

/** Validated click-to-create state; preview point is transient and never exported. */
export function createContentDraft() {
  let mode = 'select', start = null;
  return {
    get mode() { return mode; },
    get start() { return start; },
    setMode(value) {
      if (!['select', 'marker', 'route', 'measurement', 'arrow', 'circle', 'vehicle'].includes(value)) throw new Error('أداة غير صالحة.');
      mode = value; start = null;
    },
    click(point, { id, title, color }) {
      if (mode === 'select') return null;
      const p = scenePoint(point);
      if (!['marker', 'vehicle'].includes(mode) && !start) { start = p; return null; }
      const item = contentItem({ id, title, color, kind: mode, points: ['marker', 'vehicle'].includes(mode) ? [p] : [start, p] });
      mode = 'select'; start = null;
      return item;
    },
  };
}
