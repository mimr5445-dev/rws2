import { BOOKMARK_KEY, MAX_BOOKMARKS, MAX_BOOKMARK_BYTES, cameraBookmark, parseBookmarks, serializeBookmarks, bookmarkFlight } from './cameraBookmarks.js';

export function mountBookmarkPanel(camera) {
  const list = document.getElementById('bookmark-list');
  const message = document.getElementById('bookmark-message');
  const name = document.getElementById('bookmark-name');
  const upload = document.getElementById('bookmark-file');
  let bookmarks = [];
  const say = (text) => { message.textContent = text; };
  try {
    const stored = localStorage.getItem(BOOKMARK_KEY);
    if (stored) bookmarks = parseBookmarks(stored);
  } catch {
    say('تعذّر تحميل الحفظ المحلي. لن تُستبدل البيانات إلا عند الحفظ أو الاستيراد.');
  }
  const persist = () => {
    try {
      localStorage.setItem(BOOKMARK_KEY, serializeBookmarks(bookmarks));
      say('تم الحفظ في هذا المتصفح. صدّر نسخة للاحتفاظ بها.');
    } catch {
      say('تعذّر الحفظ الدائم؛ اللقطات في الذاكرة فقط. صدّر نسخة قبل إغلاق الصفحة.');
    }
  };
  const render = () => {
    list.replaceChildren();
    for (const [index, bookmark] of bookmarks.entries()) {
      const row = document.createElement('li');
      const go = document.createElement('button');
      go.type = 'button';
      go.textContent = bookmark.name;
      go.setAttribute('aria-label', `الانتقال إلى اللقطة: ${bookmark.name}`);
      go.addEventListener('click', () => {
        try {
          const { destination, options } = bookmarkFlight(bookmark);
          const flight = camera.flyTo(destination, options);
          say(`جارٍ الانتقال إلى: ${bookmark.name}`);
          // The flight contract exposes completion on .done, not a Promise return.
          flight?.done?.catch(() => say('تعذّر إكمال الانتقال.'));
        } catch { say('تعذّر الانتقال إلى اللقطة.'); }
      });
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'حذف';
      remove.setAttribute('aria-label', `حذف اللقطة: ${bookmark.name}`);
      remove.addEventListener('click', () => {
        bookmarks.splice(index, 1);
        persist();
        render();
      });
      row.append(go, remove);
      list.append(row);
    }
    document.getElementById('save-bookmark').disabled = bookmarks.length >= MAX_BOOKMARKS;
  };
  document.getElementById('save-bookmark').addEventListener('click', () => {
    try {
      if (bookmarks.length >= MAX_BOOKMARKS) throw new Error('الحد الأقصى 20 لقطة.');
      bookmarks.push(cameraBookmark(name.value, camera.pose()));
      name.value = '';
      persist();
      render();
    } catch (error) { say(error.message); }
  });
  document.getElementById('export-bookmarks').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([serializeBookmarks(bookmarks)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rws2-camera-bookmarks.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    say('تم طلب تنزيل ملف اللقطات.');
  });
  document.getElementById('import-bookmarks').addEventListener('click', () => upload.click());
  upload.addEventListener('change', async () => {
    const file = upload.files?.[0];
    upload.value = '';
    if (!file) return;
    try {
      if (file.size > MAX_BOOKMARK_BYTES) throw new Error('الملف أكبر من الحد المسموح.');
      const incoming = parseBookmarks(await file.text());
      // Import is additive, never silently replaces the user's existing shots.
      if (incoming.length + bookmarks.length > MAX_BOOKMARKS) throw new Error('الاستيراد يتجاوز الحد: 20 لقطة. احذف بعض اللقطات أولًا.');
      bookmarks.push(...incoming);
      persist();
      render();
    } catch (error) { say(error.message); }
  });
  render();
}
