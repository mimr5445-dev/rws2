import { BOOKMARK_KEY, parseBookmarks, serializeBookmarks } from './cameraBookmarks.js';
import { CONTENT_KEY, parseContent, serializeContent } from './sceneContent.js';
import { sequenceTiming } from './bookmarkSequence.js';
export const PROJECT_KEY = 'rws2.project.v1';
export const MAX_PROJECT_BYTES = 256000;

export function normalizeProject(value) {
  if (value?.format !== 'rws2-project' || value.version !== 1 || typeof value.name !== 'string' ||
      !value.name.trim() || value.name.trim().length > 80 || typeof value.contentVisible !== 'boolean')
    throw new Error('صيغة المشروع أو اسمه غير صالح.');
  const mapStyle = value.mapStyle === undefined ? 'natural' : value.mapStyle;
  if (!['natural', 'political'].includes(mapStyle)) throw new Error('نمط الخريطة غير صالح.');
  const bookmarks = parseBookmarks(serializeBookmarks(value.bookmarks));
  const items = parseContent(serializeContent(value.items));
  const ids = new Set(items.map(item => item.id));
  if (bookmarks.some(shot => shot.contentIds?.some(id => !ids.has(id))))
    throw new Error('تحتوي لقطة على عنصر غير موجود في المشروع.');
  const timing = sequenceTiming(value.timing?.durationS, value.timing?.holdS);
  return { format: 'rws2-project', version: 1, name: value.name.trim(), bookmarks, items, timing, contentVisible: value.contentVisible, mapStyle };
}
export function serializeProject(value) {
  const text = JSON.stringify(normalizeProject(value), null, 2);
  if (new TextEncoder().encode(text).length > MAX_PROJECT_BYTES) throw new Error('حجم ملف المشروع أكبر من المسموح.');
  return text;
}
export function parseProject(text) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).length > MAX_PROJECT_BYTES) throw new Error('حجم ملف المشروع أكبر من المسموح.');
  let value;
  try { value = JSON.parse(text); } catch { throw new Error('ملف المشروع ليس JSON صالحًا.'); }
  return normalizeProject(value);
}
export function emptyProject() {
  return { format: 'rws2-project', version: 1, name: 'مشروع جديد', bookmarks: [], items: [], timing: { durationS: 2, holdS: 2 }, contentVisible: true, mapStyle: 'natural' };
}

/** One canonical storage key; validate the full snapshot before any state change. */
export function createProjectStore(storage) {
  let state = emptyProject();
  const warnings = [], listeners = new Set();
  try {
    const canonical = storage.getItem(PROJECT_KEY);
    if (canonical !== null) state = parseProject(canonical);
    else {
      for (const [key, field, parse] of [[BOOKMARK_KEY, 'bookmarks', parseBookmarks], [CONTENT_KEY, 'items', parseContent]]) {
        try { const raw = storage.getItem(key); if (raw !== null) state[field] = parse(raw); }
        catch { warnings.push('تعذّر قراءة جزء من الحفظ القديم؛ لم نحذفه.'); }
      }
    }
  } catch { warnings.push('تعذّر قراءة المشروع المحفوظ؛ البيانات القديمة لم تُحذف.'); }
  const get = () => normalizeProject(state);
  function save(next, reason) {
    const normalized = normalizeProject(next);
    const text = serializeProject(normalized);
    let persisted = true;
    try { storage.setItem(PROJECT_KEY, text); } catch { persisted = false; }
    state = normalized;
    for (const listener of listeners) listener(get(), reason);
    return persisted;
  }
  return {
    get, warnings,
    update(patch) { return save({ ...state, ...patch }, 'update'); },
    replace(project) { return save(project, 'replace'); },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  };
}
