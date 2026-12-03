import { duplicateShot, updateShot } from './shotEditing.js';
import { serializeProject } from './projectStore.js';
import { createBookmarkSequence, sequenceTiming } from './bookmarkSequence.js';
import { BOOKMARK_KEY, MAX_BOOKMARKS, MAX_BOOKMARK_BYTES, cameraBookmark, parseBookmarks, serializeBookmarks, bookmarkFlight } from './cameraBookmarks.js';

export function mountBookmarkPanel(camera, { beforePlay = () => {}, onShot = () => {}, onPlaybackEnd = () => {}, projectStore } = {}) {
  const list = document.getElementById('bookmark-list');
  const message = document.getElementById('bookmark-message');
  const name = document.getElementById('bookmark-name');
  const upload = document.getElementById('bookmark-file');
  let bookmarks = [];
  let editingIndex = null;
  let uploadGeneration = 0;
  let activeShots = [];
  let previewActive = false, previewFlight = null;
  const interruptListeners = new Set();
  const stop = ({ keepPreview = false } = {}) => {
    for (const listener of interruptListeners) listener();
    sequence.stop();
    const flight = previewFlight; previewFlight = null; flight?.cancel();
    if (previewActive && !keepPreview) { previewActive = false; onPlaybackEnd(); }
    document.getElementById('finish-shot-preview').hidden = !previewActive;
  };
  const resetEdit = () => {
    editingIndex = null;
    name.value = '';
    document.getElementById('save-bookmark').textContent = 'حفظ الزاوية';
    document.getElementById('cancel-bookmark-edit').hidden = true;
    document.getElementById('save-bookmark').disabled = bookmarks.length >= MAX_BOOKMARKS;
    document.getElementById('shot-timing').hidden = true;
    document.getElementById('shot-content').hidden = true;
    document.getElementById('shot-pose-label').hidden = true;
    document.getElementById('shot-update-pose').checked = false;
  };
  const say = (text) => { message.textContent = text; };
  try {
    if (projectStore) bookmarks = projectStore.get().bookmarks;
    else {
      const stored = localStorage.getItem(BOOKMARK_KEY);
      if (stored) bookmarks = parseBookmarks(stored);
    }
  } catch {
    say('تعذّر تحميل الحفظ المحلي. لن تُستبدل البيانات إلا عند الحفظ أو الاستيراد.');
  }
  const persist = () => {
    try {
      if (projectStore) {
        if (!projectStore.update({ bookmarks })) throw new Error('storage');
      } else localStorage.setItem(BOOKMARK_KEY, serializeBookmarks(bookmarks));
      say('تم الحفظ في هذا المتصفح. صدّر نسخة للاحتفاظ بها.');
    } catch {
      say('تعذّر الحفظ الدائم؛ اللقطات في الذاكرة فقط. صدّر نسخة قبل إغلاق الصفحة.');
    }
  };
  const commitBookmarks = (next) => {
    if (projectStore) serializeProject({ ...projectStore.get(), bookmarks: next });
    else serializeBookmarks(next);
    bookmarks = next; persist();
  };
  const readTiming = () => sequenceTiming(Number(document.getElementById('sequence-duration').value), Number(document.getElementById('sequence-hold').value));
  const loadTiming = (timing) => {
    document.getElementById('sequence-duration').value = String(timing.durationS);
    document.getElementById('sequence-hold').value = String(timing.holdS);
  };
  if (projectStore) loadTiming(projectStore.get().timing);
  for (const id of ['sequence-duration', 'sequence-hold']) document.getElementById(id).addEventListener('change', () => {
    try {
      const timing = readTiming();
      if (projectStore && !projectStore.update({ timing })) throw new Error('تعذّر حفظ التوقيت؛ صدّر المشروع قبل المغادرة.');
    } catch (error) { say(error.message); }
  });
  const sequence = createBookmarkSequence(camera, {
    onState(state) {
      if (state.playing) onShot(activeShots[state.index]); else onPlaybackEnd();
      say(state.playing ? `تشغيل ${state.index + 1}/${state.count}: ${state.name}` :
        state.reason === 'complete' ? 'اكتمل عرض اللقطات.' : state.reason === 'error' ? 'تعذّر إكمال العرض.' : 'توقف العرض.');
      render();
    },
  });
  const playSnapshot = (shots, timing) => {
    resetEdit();
    beforePlay();
    activeShots = shots.map(shot => ({ ...shot, ...(shot.contentIds === undefined ? {} : { contentIds: [...shot.contentIds] }) }));
    return sequence.play(activeShots, timing);
  };
  const play = () => {
    stop();
    return playSnapshot(bookmarks, readTiming());
  };
  document.getElementById('play-bookmarks').addEventListener('click', async () => {
    try { await play(); } catch (error) { say(error.message); }
  });
  document.getElementById('stop-bookmarks').addEventListener('click', () => stop());
  document.getElementById('finish-shot-preview').addEventListener('click', () => stop());
  document.getElementById('cancel-bookmark-edit').addEventListener('click', resetEdit);
  document.addEventListener?.('visibilitychange', () => { if (document.hidden) stop(); });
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
          stop();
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
        try { stop(); commitBookmarks(bookmarks.filter((_, i) => i !== index)); }
        catch (error) { say(error.message); return; }
        render();
      });
      const rename = document.createElement('button');
      rename.type = 'button';
      rename.textContent = 'تعديل';
      rename.setAttribute('aria-label', `تعديل اسم: ${bookmark.name}`);
      rename.addEventListener('click', () => {
        editingIndex = index;
        name.value = bookmark.name;
        const defaultTiming = projectStore?.get().timing ?? { durationS: 2, holdS: 2 };
        document.getElementById('shot-duration').value = String(bookmark.durationS ?? defaultTiming.durationS);
        document.getElementById('shot-hold').value = String(bookmark.holdS ?? defaultTiming.holdS);
        const choices = document.getElementById('shot-content-list');
        choices.replaceChildren();
        for (const item of projectStore?.get().items ?? []) {
          const label = document.createElement('label'), input = document.createElement('input');
          input.type = 'checkbox'; input.value = item.id;
          input.checked = bookmark.contentIds === undefined || bookmark.contentIds.includes(item.id);
          label.append(input, document.createTextNode(item.title)); choices.append(label);
        }
        document.getElementById('shot-content-custom').checked = bookmark.contentIds !== undefined;
        document.getElementById('shot-content').hidden = !projectStore;
        document.getElementById('shot-pose-label').hidden = false;
        document.getElementById('shot-update-pose').checked = false;
        document.getElementById('shot-timing').hidden = false;
        document.getElementById('save-bookmark').textContent = 'تحديث اللقطة';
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
        const reordered = [...bookmarks];
        [reordered[index], reordered[next]] = [reordered[next], reordered[index]];
        try { stop(); commitBookmarks(reordered); resetEdit(); render(); } catch (error) { say(error.message); }
      };
      up.addEventListener('click', () => move(-1));
      down.addEventListener('click', () => move(1));
      const preview = document.createElement('button');
      preview.type = 'button'; preview.textContent = 'معاينة';
      preview.setAttribute('aria-label', `معاينة اللقطة: ${bookmark.name}`);
      preview.addEventListener('click', () => {
        try {
          stop(); beforePlay(); previewActive = true; onShot(bookmark);
          document.getElementById('finish-shot-preview').hidden = false;
          const { destination, options } = bookmarkFlight(bookmark);
          const flight = camera.flyTo(destination, options); previewFlight = flight;
          flight?.done?.then(result => { if (previewFlight === flight) { previewFlight = null; if (result !== 'complete') { stop(); say('توقفت المعاينة.'); } } })
            .catch(() => { if (previewFlight === flight) { stop(); say('تعذّرت المعاينة.'); } });
          say(`معاينة: ${bookmark.name}`);
        } catch (error) { stop(); say(error.message); }
      });
      const duplicate = document.createElement('button');
      duplicate.type = 'button'; duplicate.textContent = 'نسخ';
      duplicate.setAttribute('aria-label', `نسخ اللقطة: ${bookmark.name}`);
      duplicate.addEventListener('click', () => {
        try { const next = duplicateShot(bookmarks, index); stop(); commitBookmarks(next); resetEdit(); render(); }
        catch (error) { say(error.message); }
      });
      for (const button of [go, remove, rename, preview, duplicate, up, down]) button.disabled = sequence.playing;
      duplicate.disabled ||= bookmarks.length >= MAX_BOOKMARKS;
      up.disabled ||= index === 0;
      down.disabled ||= index === bookmarks.length - 1;
      row.append(go, preview, rename, duplicate, remove, up, down);
      list.append(row);
    }
    document.getElementById('save-bookmark').disabled = sequence.playing || (editingIndex === null && bookmarks.length >= MAX_BOOKMARKS);
    for (const id of ['import-bookmarks', 'bookmark-name', 'sequence-duration', 'sequence-hold', 'cancel-bookmark-edit', 'shot-duration', 'shot-hold', 'shot-update-pose'])
      document.getElementById(id).disabled = sequence.playing;
    document.getElementById('play-bookmarks').disabled = sequence.playing || !bookmarks.length;
    document.getElementById('stop-bookmarks').disabled = !sequence.playing;
  };
  document.getElementById('save-bookmark').addEventListener('click', () => {
    try {
      if (sequence.playing) return;
      if (editingIndex !== null) {
        const timing = sequenceTiming(Number(document.getElementById('shot-duration').value), Number(document.getElementById('shot-hold').value));
        const contentIds = projectStore && document.getElementById('shot-content-custom').checked
          ? [...document.querySelectorAll('#shot-content-list input:checked')].map(input => input.value) : undefined;
        const pose = document.getElementById('shot-update-pose').checked ? camera.pose() : undefined;
        const updated = updateShot(name.value, bookmarks[editingIndex], timing, contentIds, pose);
        const candidate = bookmarks.map((shot, index) => index === editingIndex ? updated : shot);
        stop(); commitBookmarks(candidate);
      }
      else {
        if (bookmarks.length >= MAX_BOOKMARKS) throw new Error('الحد الأقصى 20 لقطة.');
        const shot = cameraBookmark(name.value, { ...camera.pose(), ...(projectStore ? readTiming() : {}) });
        stop(); commitBookmarks([...bookmarks, shot]);
      }
      resetEdit();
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
    const generation = ++uploadGeneration;
    if (!file) return;
    try {
      if (file.size > MAX_BOOKMARK_BYTES) throw new Error('الملف أكبر من الحد المسموح.');
      const incoming = parseBookmarks(await file.text());
      if (generation !== uploadGeneration) return;
      if (sequence.playing) throw new Error('أوقف العرض قبل الاستيراد.');
      // Import is additive, never silently replaces the user's existing shots.
      if (incoming.length + bookmarks.length > MAX_BOOKMARKS) throw new Error('الاستيراد يتجاوز الحد: 20 لقطة. احذف بعض اللقطات أولًا.');
      resetEdit();
      // Standalone camera files have no associated item definitions; avoid dangling IDs.
      const additions = incoming.map(({ contentIds, ...shot }) => shot);
      stop(); commitBookmarks([...bookmarks, ...additions]);
      if (incoming.some(shot => shot.contentIds !== undefined)) say('تم استيراد الزوايا دون اختيارات العناصر؛ استخدم ملف المشروع لنقلها.');
      render();
    } catch (error) { if (generation === uploadGeneration) say(error.message); }
  });
  render();
  projectStore?.subscribe((project, reason) => {
    if (reason !== 'replace') { bookmarks = project.bookmarks; return; }
    uploadGeneration++; stop(); bookmarks = project.bookmarks; loadTiming(project.timing); resetEdit(); render();
  });
  return {
    play, playSnapshot, prepare(shot) { beforePlay(); onShot(shot); }, clearPreview: onPlaybackEnd, stop,
    onInterrupt(listener) { interruptListeners.add(listener); return () => interruptListeners.delete(listener); },
    get playing() { return sequence.playing; },
    get previewing() { return previewActive; },
  };
}
