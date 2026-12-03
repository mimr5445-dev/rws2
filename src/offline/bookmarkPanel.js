import { createBookmarkSequence, sequenceTiming } from './bookmarkSequence.js';
import { BOOKMARK_KEY, MAX_BOOKMARKS, MAX_BOOKMARK_BYTES, cameraBookmark, parseBookmarks, serializeBookmarks, bookmarkFlight } from './cameraBookmarks.js';

export function mountBookmarkPanel(camera, { beforePlay = () => {} } = {}) {
  const list = document.getElementById('bookmark-list');
  const message = document.getElementById('bookmark-message');
  const name = document.getElementById('bookmark-name');
  const upload = document.getElementById('bookmark-file');
  let bookmarks = [];
  let editingIndex = null;
  const resetEdit = () => {
    editingIndex = null;
    name.value = '';
    document.getElementById('save-bookmark').textContent = 'حفظ الزاوية';
    document.getElementById('cancel-bookmark-edit').hidden = true;
    document.getElementById('save-bookmark').disabled = bookmarks.length >= MAX_BOOKMARKS;
  };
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
  const sequence = createBookmarkSequence(camera, {
    onState(state) {
      say(state.playing ? `تشغيل ${state.index + 1}/${state.count}: ${state.name}` :
        state.reason === 'complete' ? 'اكتمل عرض اللقطات.' : state.reason === 'error' ? 'تعذّر إكمال العرض.' : 'توقف العرض.');
      render();
    },
  });
  document.getElementById('play-bookmarks').addEventListener('click', async () => {
    try {
      resetEdit();
      const timing = sequenceTiming(Number(document.getElementById('sequence-duration').value), Number(document.getElementById('sequence-hold').value));
      beforePlay();
      await sequence.play(bookmarks, timing);
    } catch (error) { say(error.message); }
  });
  document.getElementById('stop-bookmarks').addEventListener('click', () => sequence.stop());
  document.getElementById('cancel-bookmark-edit').addEventListener('click', resetEdit);
  document.addEventListener?.('visibilitychange', () => { if (document.hidden) sequence.stop(); });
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
        if (sequence.playing) return;
        resetEdit();
        bookmarks.splice(index, 1);
        persist();
        render();
      });
      const rename = document.createElement('button');
      rename.type = 'button';
      rename.textContent = 'تسمية';
      rename.setAttribute('aria-label', `تعديل اسم: ${bookmark.name}`);
      rename.addEventListener('click', () => {
        editingIndex = index;
        name.value = bookmark.name;
        document.getElementById('save-bookmark').textContent = 'تحديث الاسم';
        document.getElementById('save-bookmark').disabled = false;
        document.getElementById('cancel-bookmark-edit').hidden = false;
        name.focus();
      });
      const up = document.createElement('button');
      const down = document.createElement('button');
      up.type = down.type = 'button';
      up.textContent = '↑'; down.textContent = '↓';
      up.setAttribute('aria-label', `تقديم: ${bookmark.name}`);
      down.setAttribute('aria-label', `تأخير: ${bookmark.name}`);
      const move = (offset) => {
        const next = index + offset;
        if (next < 0 || next >= bookmarks.length || sequence.playing) return;
        [bookmarks[index], bookmarks[next]] = [bookmarks[next], bookmarks[index]];
        resetEdit(); persist(); render();
      };
      up.addEventListener('click', () => move(-1));
      down.addEventListener('click', () => move(1));
      for (const button of [go, remove, rename, up, down]) button.disabled = sequence.playing;
      up.disabled ||= index === 0;
      down.disabled ||= index === bookmarks.length - 1;
      row.append(go, remove, rename, up, down);
      list.append(row);
    }
    document.getElementById('save-bookmark').disabled = sequence.playing || (editingIndex === null && bookmarks.length >= MAX_BOOKMARKS);
    for (const id of ['import-bookmarks', 'bookmark-name', 'sequence-duration', 'sequence-hold', 'cancel-bookmark-edit'])
      document.getElementById(id).disabled = sequence.playing;
    document.getElementById('play-bookmarks').disabled = sequence.playing || !bookmarks.length;
    document.getElementById('stop-bookmarks').disabled = !sequence.playing;
  };
  document.getElementById('save-bookmark').addEventListener('click', () => {
    try {
      if (sequence.playing) return;
      if (editingIndex !== null) bookmarks[editingIndex] = cameraBookmark(name.value, bookmarks[editingIndex]);
      else {
        if (bookmarks.length >= MAX_BOOKMARKS) throw new Error('الحد الأقصى 20 لقطة.');
        bookmarks.push(cameraBookmark(name.value, camera.pose()));
      }
      resetEdit();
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
      if (sequence.playing) throw new Error('أوقف العرض قبل الاستيراد.');
      // Import is additive, never silently replaces the user's existing shots.
      if (incoming.length + bookmarks.length > MAX_BOOKMARKS) throw new Error('الاستيراد يتجاوز الحد: 20 لقطة. احذف بعض اللقطات أولًا.');
      resetEdit();
      bookmarks.push(...incoming);
      persist();
      render();
    } catch (error) { say(error.message); }
  });
  render();
  return { stop: () => sequence.stop() };
}
