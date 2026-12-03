export const BOOKMARK_KEY = 'rws2.camera-bookmarks.v1';
export const MAX_BOOKMARKS = 20;
export const MAX_BOOKMARK_BYTES = 64000;
const fields = ['lon', 'lat', 'height', 'heading', 'pitch', 'roll'];

export function cameraBookmark(name, pose) {
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 80)
    throw new Error('اكتب اسمًا من 1 إلى 80 حرفًا.');
  const result = { name: name.trim() };
  for (const key of fields) {
    if (typeof pose?.[key] !== 'number' || !Number.isFinite(pose[key]))
      throw new Error('إحداثيات الكاميرا غير صالحة.');
    result[key] = pose[key];
  }
  if (Math.abs(result.lon) > 180 || Math.abs(result.lat) > 90 || result.height < 0 || result.height > 1e9 ||
      ['heading', 'pitch', 'roll'].some((key) => Math.abs(result[key]) > Math.PI * 2))
    throw new Error('موضع الكاميرا خارج النطاق المدعوم.');
  for (const [key, minimum] of [['durationS', 0.5], ['holdS', 0]]) {
    if (pose[key] !== undefined) {
      if (typeof pose[key] !== 'number' || !Number.isFinite(pose[key]) || pose[key] < minimum || pose[key] > 30)
        throw new Error('توقيت اللقطة خارج النطاق المدعوم.');
      result[key] = pose[key];
    }
  }
  if (pose.contentIds !== undefined) {
    if (!Array.isArray(pose.contentIds) || pose.contentIds.length > 100 ||
        pose.contentIds.some(id => typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(id)) ||
        new Set(pose.contentIds).size !== pose.contentIds.length)
      throw new Error('قائمة عناصر اللقطة غير صالحة.');
    result.contentIds = [...pose.contentIds];
  }
  return result;
}

export function parseBookmarks(text) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).length > MAX_BOOKMARK_BYTES)
    throw new Error('ملف اللقطات أكبر من الحد المسموح.');
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('الملف ليس JSON صالحًا.'); }
  if (data?.format !== 'rws2-camera-bookmarks' || data.version !== 1 || !Array.isArray(data.bookmarks) || data.bookmarks.length > MAX_BOOKMARKS)
    throw new Error('صيغة ملف اللقطات غير مدعومة (الحد 20 لقطة).');
  return data.bookmarks.map((entry) => cameraBookmark(entry?.name, entry));
}

export function serializeBookmarks(bookmarks) {
  const text = JSON.stringify({ format: 'rws2-camera-bookmarks', version: 1, bookmarks }, null, 2);
  parseBookmarks(text);
  return text;
}

export function bookmarkFlight(bookmark) {
  const b = cameraBookmark(bookmark?.name, bookmark);
  return {
    destination: { lon: b.lon, lat: b.lat, height: b.height },
    options: { durationS: b.durationS ?? 1.5, orientation: { heading: b.heading, pitch: b.pitch, roll: b.roll } },
  };
}
