import { emptyProject, MAX_PROJECT_BYTES, parseProject, serializeProject } from './projectStore.js';

export function projectSummary(project) {
  const seconds = project.bookmarks.reduce((sum, shot) => sum + (shot.durationS ?? project.timing.durationS) + (shot.holdS ?? project.timing.holdS), 0);
  return `${project.bookmarks.length} لقطة · ${project.items.length} عنصر · ${seconds.toFixed(1)} ث`;
}

export function mountProjectPanel(store, stopPlayback) {
  const get = (id) => document.getElementById(id);
  let pending = null, undo = null, readGeneration = 0;
  const say = (message) => { get('project-message').textContent = message; };
  const render = (project, reason) => {
    if (reason !== 'update') get('project-name').value = project.name;
    get('project-summary').textContent = projectSummary(project);
  };
  render(store.get());
  if (store.warnings.length) say(store.warnings.join(' '));
  store.subscribe(render);
  const cancel = () => { readGeneration++; pending = null; get('project-confirmation').hidden = true; };
  const preview = (project) => {
    pending = project;
    get('project-pending-summary').textContent = `${project.name} · ${projectSummary(project)}`;
    get('project-confirmation').hidden = false;
  };
  get('rename-project').addEventListener('click', () => {
    try { say(store.update({ name: get('project-name').value }) ? 'حُفظ اسم المشروع.' : 'الحفظ في الذاكرة فقط؛ صدّر المشروع.'); }
    catch (error) { say(error.message); }
  });
  get('new-project').addEventListener('click', () => { cancel(); preview(emptyProject()); });
  get('cancel-project-import').addEventListener('click', cancel);
  get('confirm-project-import').addEventListener('click', () => {
    if (!pending) return;
    try {
      stopPlayback();
      const previous = store.get();
      const persisted = store.replace(pending);
      undo = previous; cancel(); get('undo-project-import').hidden = false;
      say(persisted ? 'تم استبدال المشروع. يمكنك التراجع حتى إعادة تحميل الصفحة.' : 'المشروع في الذاكرة فقط؛ صدّر نسخة قبل المغادرة.');
    } catch (error) { say(error.message); }
  });
  get('undo-project-import').addEventListener('click', () => {
    if (!undo) return;
    stopPlayback();
    const persisted = store.replace(undo);
    undo = null; cancel(); get('undo-project-import').hidden = true;
    say(persisted ? 'تمت استعادة المشروع السابق.' : 'استُعيد المشروع في الذاكرة فقط؛ صدّر نسخة.');
  });
  get('export-project').addEventListener('click', () => {
    try {
      const blob = new Blob([serializeProject(store.get())], { type: 'application/json' });
      const url = URL.createObjectURL(blob), link = document.createElement('a');
      link.href = url; link.download = 'rws2-project.json';
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      say('تم طلب تنزيل ملف المشروع.');
    } catch (error) { say(error.message); }
  });
  get('import-project').addEventListener('click', () => get('project-file').click());
  get('project-file').addEventListener('change', async () => {
    const file = get('project-file').files?.[0]; get('project-file').value = '';
    if (!file) return;
    // A new attempt invalidates any earlier preview, even if the new file fails.
    cancel();
    const generation = readGeneration;
    try {
      if (file.size > MAX_PROJECT_BYTES) throw new Error('ملف المشروع كبير جدًا.');
      const text = await file.text();
      if (generation !== readGeneration) return;
      preview(parseProject(text));
      say('راجع الملخص ثم أكّد الاستبدال، أو ألغِ دون تغيير مشروعك.');
    } catch (error) { if (generation === readGeneration) say(error.message); }
  });
}
