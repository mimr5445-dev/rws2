import { serializeProject } from './projectStore.js';
import { CONTENT_KEY, MAX_ITEMS, MAX_CONTENT_BYTES, contentItem, createContentDraft, parseContent, serializeContent, surfaceDistance } from './sceneContent.js';

export function itemsForShot(items, ids) {
  if (ids === null) return items;
  return items.filter(item => ids.has(item.id));
}

export function mountContentPanel(layer, stopPlayback, projectStore, focusVehicle = () => {}) {
  const get = (id) => document.getElementById(id);
  const message = get('content-message'), title = get('content-title'), color = get('content-color');
  const draft = createContentDraft();
  let items = [], editing = null, visible = true, previewIds = null, uploadGeneration = 0;
  const say = (text) => { message.textContent = text; };
  try {
    if (projectStore) { const project = projectStore.get(); items = project.items; visible = project.contentVisible; }
    else { const stored = localStorage.getItem(CONTENT_KEY); if (stored) items = parseContent(stored); }
  } catch { say('تعذّر تحميل العناصر المحلية. يمكنك استيراد نسخة احتياطية.'); }
  const persist = () => {
    try {
      if (projectStore) {
        const valid = new Set(items.map(item => item.id));
        const bookmarks = projectStore.get().bookmarks.map(shot => shot.contentIds === undefined ? shot : { ...shot, contentIds: shot.contentIds.filter(id => valid.has(id)) });
        if (!projectStore.update({ items, contentVisible: visible, bookmarks })) throw new Error('storage'); }
      else localStorage.setItem(CONTENT_KEY, serializeContent(items));
      say('حُفظت العناصر محليًا.');
    }
    catch { say('تعذّر الحفظ الدائم؛ صدّر العناصر قبل إغلاق الصفحة.'); }
  };
  const commitItems = (next) => {
    if (projectStore) {
      const valid = new Set(next.map(item => item.id));
      const bookmarks = projectStore.get().bookmarks.map(shot => shot.contentIds === undefined ? shot : { ...shot, contentIds: shot.contentIds.filter(id => valid.has(id)) });
      serializeProject({ ...projectStore.get(), items: next, contentVisible: visible, bookmarks });
    } else serializeContent(next);
    items = next; persist();
  };
  const render = () => {
    layer.render(itemsForShot(items, previewIds), draft.start, visible);
    const list = get('content-list');
    list.replaceChildren();
    for (const [index, item] of items.entries()) {
      const row = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = item.title + (['measurement', 'circle'].includes(item.kind) ? ` · ${item.kind === 'circle' ? 'نصف القطر ' : ''}${(surfaceDistance(...item.points) / 1000).toFixed(2)} كم` : '');
      const edit = document.createElement('button');
      edit.type = 'button'; edit.textContent = 'تعديل';
      edit.setAttribute('aria-label', `تعديل: ${item.title}`);
      edit.addEventListener('click', () => {
        stopPlayback(); draft.setMode('select'); editing = index;
        title.value = item.title; color.value = item.color;
        get('update-content').hidden = false;
        say('عدّل العنوان واللون ثم احفظ التعديل.');
        render(); title.focus();
      });
      const remove = document.createElement('button');
      remove.type = 'button'; remove.textContent = 'حذف';
      remove.setAttribute('aria-label', `حذف: ${item.title}`);
      remove.addEventListener('click', () => {
        try { stopPlayback(); commitItems(items.filter((_, i) => i !== index)); editing = null; get('update-content').hidden = true; render(); }
        catch (error) { say(error.message); }
      });
      if (item.kind === 'vehicle') {
        const focus = document.createElement('button'); focus.type = 'button'; focus.textContent = 'اقتراب';
        focus.setAttribute('aria-label', `اقتراب: ${item.title}`);
        focus.addEventListener('click', () => { stopPlayback(); focusVehicle(item.points[0]); });
        row.append(label, focus, edit, remove);
      } else row.append(label, edit, remove);
      list.append(row);
    }
    get('toggle-content').setAttribute('aria-pressed', String(visible));
    for (const kind of ['marker', 'route', 'measurement', 'arrow', 'circle', 'vehicle'])
      get(`add-${kind}`).setAttribute('aria-pressed', String(draft.mode === kind));
  };
  for (const kind of ['marker', 'route', 'measurement', 'arrow', 'circle', 'vehicle']) get(`add-${kind}`).addEventListener('click', () => {
    stopPlayback(); editing = null; get('update-content').hidden = true;
    if (items.length >= MAX_ITEMS) { say('الحد الأقصى 100 عنصر.'); return; }
    visible = true; get('toggle-content').setAttribute('aria-pressed', 'true');
    draft.setMode(kind);
    say(kind === 'vehicle' ? 'المس الخريطة لوضع الآلية، ثم اختر اقتراب لرؤيتها.' : kind === 'marker' ? 'المس الخريطة لوضع العلامة.' : kind === 'circle' ? 'المس مركز النطاق ثم نقطة على حافته.' : 'المس نقطة البداية ثم نقطة النهاية.');
    render();
  });
  get('cancel-content').addEventListener('click', () => {
    draft.setMode('select'); editing = null; get('update-content').hidden = true; say(''); render();
  });
  get('update-content').addEventListener('click', () => {
    try {
      if (editing === null) return;
      stopPlayback();
      const updated = contentItem({ ...items[editing], title: title.value, color: color.value });
      commitItems(items.map((item, index) => index === editing ? updated : item));
      editing = null; get('update-content').hidden = true; render();
    } catch (error) { say(error.message); }
  });
  get('toggle-content').addEventListener('click', () => {
    stopPlayback(); visible = !visible;
    get('toggle-content').setAttribute('aria-pressed', String(visible));
    draft.setMode('select'); persist(); render();
  });
  get('export-content').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([serializeContent(items)], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'rws2-scene-content.json';
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    say('تم طلب تنزيل ملف العناصر.');
  });
  get('import-content').addEventListener('click', () => get('content-file').click());
  get('content-file').addEventListener('change', async () => {
    const file = get('content-file').files?.[0]; get('content-file').value = '';
    const generation = ++uploadGeneration;
    if (!file) return;
    try {
      if (file.size > MAX_CONTENT_BYTES) throw new Error('ملف العناصر كبير جدًا.');
      const incoming = parseContent(await file.text());
      if (generation !== uploadGeneration) return;
      if (incoming.length + items.length > MAX_ITEMS) throw new Error('الاستيراد يتجاوز حد 100 عنصر.');
      // Re-key imported items, so repeated imports cannot collide with existing IDs.
      stopPlayback();
      const additions = incoming.map((item) => ({ ...item, id: crypto.randomUUID() }));
      commitItems([...items, ...additions]); draft.setMode('select'); editing = null; get('update-content').hidden = true;
      render();
    } catch (error) { if (generation === uploadGeneration) say(error.message); }
  });
  render();
  projectStore?.subscribe((project, reason) => {
    if (reason !== 'replace') return;
    uploadGeneration++; draft.setMode('select'); editing = null; previewIds = null; get('update-content').hidden = true;
    items = project.items; visible = project.contentVisible;
    title.value = ''; color.value = '#ffe39a'; say(''); render();
  });
  return {
    previewShot(shot) { previewIds = shot?.contentIds === undefined ? null : new Set(shot.contentIds); render(); },
    clearPreview() { previewIds = null; render(); },
    cancel() { draft.setMode('select'); render(); },
    handleClick(point) {
      if (draft.mode === 'select') return false;
      if (!point) { say('اختر نقطة على سطح الأرض.'); return true; }
      try {
        if (items.length >= MAX_ITEMS) throw new Error('الحد الأقصى 100 عنصر.');
        const defaults = { marker: 'علامة', route: 'مسار', measurement: 'مسافة', arrow: 'سهم', circle: 'نطاق', vehicle: 'دبابة' };
        const item = draft.click(point, { id: crypto.randomUUID(), title: title.value.trim() || defaults[draft.mode], color: color.value });
        if (item) commitItems([...items, item]);
        else say('اختر نقطة النهاية؛ يمكنك إلغاء الرسم.');
        render();
      } catch (error) { say(error.message); }
      return true;
    },
  };
}
