const MAX_SECONDS = 120;
const MAX_BYTES = 100_000_000;

export function videoSize(width, height) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) throw new Error('لا توجد صورة جاهزة.');
  const scale = Math.min(1, 1280 / width, 720 / height);
  return { width: Math.max(2, Math.floor(width * scale / 2) * 2), height: Math.max(2, Math.floor(height * scale / 2) * 2) };
}
export function sequenceSeconds(project) {
  if (!project.bookmarks.length) throw new Error('احفظ لقطة واحدة على الأقل.');
  const seconds = project.bookmarks.reduce((sum, shot) => sum + (shot.durationS ?? project.timing.durationS) + (shot.holdS ?? project.timing.holdS), 0);
  if (seconds > MAX_SECONDS) throw new Error('الحد الأقصى للتسجيل دقيقتان.');
  return seconds;
}
export function supportedWebm(Recorder = globalThis.MediaRecorder) {
  if (!Recorder || typeof Recorder.isTypeSupported !== 'function') return null;
  return ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(type => Recorder.isTypeSupported(type)) ?? null;
}

export function abortable(promise, signal) {
  if (signal.aborted) { Promise.resolve(promise).catch(() => {}); return Promise.reject(new Error('أُلغي التسجيل.')); }
  return new Promise((resolve, reject) => {
    const abort = () => { cleanup(); reject(new Error('أُلغي التسجيل.')); };
    const cleanup = () => signal.removeEventListener('abort', abort);
    signal.addEventListener('abort', abort, { once: true });
    Promise.resolve(promise).then(value => { cleanup(); resolve(value); }, error => { cleanup(); reject(error); });
  });
}

/** Real-time scene-only recording. Never return partial files on cancellation/failure. */
export async function recordSequence({ renderer, viewer, credits, playback, project, signal }) {
  sequenceSeconds(project);
  const mimeType = supportedWebm();
  if (!mimeType) throw new Error('هذا المتصفح لا يدعم تسجيل WebM.');
  if (signal.aborted || document.hidden) throw new Error('أُلغي التسجيل.');
  const source = viewer.scene.canvas, size = videoSize(source.width, source.height);
  const originalWidth = source.width, originalHeight = source.height;
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  if (!ctx || typeof canvas.captureStream !== 'function') throw new Error('هذا المتصفح لا يدعم التقاط الفيديو.');
  ctx.font = '12px sans-serif';
  const words = `${credits} · WGS84 ellipsoid / no elevation`.split(/\s+/), lines = [];
  let line = '';
  for (const word of words) {
    if (line && ctx.measureText(`${line} ${word}`).width > size.width - 24) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  canvas.width = size.width; canvas.height = size.height + 16 + lines.length * 17;
  const draw = () => {
    if (source.width !== originalWidth || source.height !== originalHeight) throw new Error('تغيّر حجم المشهد أثناء التسجيل.');
    ctx.drawImage(source, 0, 0, size.width, size.height);
    ctx.fillStyle = '#06111e'; ctx.fillRect(0, size.height, canvas.width, canvas.height - size.height);
    ctx.fillStyle = '#afc9c7'; ctx.font = '12px sans-serif'; ctx.direction = 'ltr';
    lines.forEach((text, index) => ctx.fillText(text, 12, size.height + 19 + index * 17));
  };
  let stream, recorder, off = () => {}, raf = 0, timer, failure = null, bytes = 0, intentionalStop = false;
  const chunks = [];
  const abort = () => playback.stop();
  const hidden = () => { if (document.hidden) { failure = new Error('أُلغي التسجيل لأن الصفحة لم تعد ظاهرة.'); playback.stop(); } };
  signal.addEventListener('abort', abort);
  document.addEventListener('visibilitychange', hidden);
  try {
    playback.prepare?.(project.bookmarks[0]);
    off = viewer.scene.postRender.addEventListener(() => {
      try { draw(); } catch (error) { failure = error; playback.stop(); }
    });
    const tick = () => { viewer.scene.requestRender(); raf = requestAnimationFrame(tick); };
    tick();
    await abortable(renderer.frame.renderOnce({ timeoutMs: 5000 }), signal);
    if (failure || document.hidden) throw failure ?? new Error('أُلغي التسجيل.');
    // Capture starts only after the first shot's filter has actually rendered.
    draw();
    stream = canvas.captureStream(24);
    recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2_500_000 });
    const stopped = new Promise(resolve => {
      recorder.addEventListener('stop', () => {
        if (!intentionalStop) { failure ??= new Error('توقف ترميز الفيديو مبكرًا.'); playback.stop(); }
        resolve();
      }, { once: true });
      recorder.addEventListener('error', event => { failure = event.error ?? new Error('فشل ترميز الفيديو.'); playback.stop(); });
    });
    recorder.addEventListener('dataavailable', event => {
      if (!event.data?.size) return;
      bytes += event.data.size;
      if (bytes > MAX_BYTES) { failure = new Error('تجاوز التسجيل حد الذاكرة.'); playback.stop(); return; }
      chunks.push(event.data);
    });
    await abortable(new Promise(resolve => setTimeout(resolve, 250)), signal);
    if (signal.aborted || failure || document.hidden) throw failure ?? new Error('أُلغي التسجيل.');
    draw(); recorder.start(1000);
    timer = setTimeout(() => { failure = new Error('انتهت مهلة التسجيل.'); playback.stop(); }, (MAX_SECONDS + 15) * 1000);
    // Allow the capture track to emit initial frames even if the first flight is a no-op.
    await abortable(new Promise(resolve => setTimeout(resolve, 500)), signal);
    if (signal.aborted || failure || document.hidden) throw failure ?? new Error('أُلغي التسجيل.');
    const result = await playback.playSnapshot(project.bookmarks, project.timing);
    intentionalStop = true;
    if (recorder.state !== 'inactive') recorder.stop();
    let stopTimer;
    try { await Promise.race([stopped, new Promise((_, reject) => { stopTimer = setTimeout(() => reject(new Error('تعذّر إنهاء التسجيل.')), 5000); })]); }
    finally { clearTimeout(stopTimer); }
    if (signal.aborted || result !== 'complete') throw failure ?? new Error('أُلغي التسجيل؛ لم يُنزّل ملف جزئي.');
    if (failure) throw failure;
    const blob = new Blob(chunks, { type: mimeType });
    if (!blob.size) throw new Error('لم ينتج المتصفح فيديو.');
    return blob;
  } finally {
    clearTimeout(timer); cancelAnimationFrame(raf); off();
    if (!playback.playing && !playback.previewing) playback.clearPreview?.();
    signal.removeEventListener('abort', abort); document.removeEventListener('visibilitychange', hidden);
    intentionalStop = true;
    try { if (recorder && recorder.state !== 'inactive') recorder.stop(); }
    finally { stream?.getTracks().forEach(track => track.stop()); }
  }
}

export function mountVideoExport(renderer, viewer, credits, playback, store) {
  const button = document.getElementById('export-video'), cancel = document.getElementById('cancel-video'), message = document.getElementById('video-message');
  let active = null;
  cancel.addEventListener('click', () => { active?.abort(); playback.stop(); });
  button.addEventListener('click', async () => {
    if (active) return;
    const controller = new AbortController(); active = controller; button.disabled = true; cancel.hidden = false;
    let unsubscribe = () => {}, uninterrupt = () => {};
    const hidden = () => { if (document.hidden) controller.abort(); };
    try {
      if (!supportedWebm()) throw new Error('هذا المتصفح لا يدعم تسجيل WebM.');
      const project = store.get();
      sequenceSeconds(project);
      playback.stop(); renderer.camera.cancelFlight();
      uninterrupt = playback.onInterrupt(() => controller.abort());
      unsubscribe = store.subscribe(() => controller.abort());
      document.addEventListener('visibilitychange', hidden);
      message.textContent = 'جارٍ تجهيز المشهد…';
      const settled = await abortable(renderer.whenSettled({ timeoutMs: 15000 }), controller.signal);
      if (controller.signal.aborted) throw new Error('أُلغي التسجيل.');
      if (settled.state !== 'settled') throw new Error('المشهد لم يكتمل تحميله؛ أعد المحاولة.');
      message.textContent = 'جارٍ التسجيل بالوقت الفعلي…';
      const blob = await recordSequence({ renderer, viewer, credits, playback, project, signal: controller.signal });
      const url = URL.createObjectURL(blob), link = document.createElement('a');
      link.href = url; link.download = `rws2-sequence-${new Date().toISOString().replace(/[:.]/g, '-')}.webm`;
      document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      message.textContent = 'تم طلب تنزيل الفيديو.';
    } catch (error) { message.textContent = `لم يكتمل التسجيل: ${error.message}`; }
    finally { uninterrupt(); unsubscribe(); document.removeEventListener('visibilitychange', hidden); active = null; button.disabled = false; cancel.hidden = true; }
  });
}
