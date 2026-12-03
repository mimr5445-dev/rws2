/** Local raster may be absent from an incomplete deployment: keep political fallback usable. */
export async function reliefAvailable(fetcher = fetch, timeoutMs = 5000) {
  const controller = new AbortController(); let timeout;
  try {
    const deadline = new Promise(resolve => { timeout = setTimeout(() => { controller.abort(); resolve(null); }, timeoutMs); });
    const response = await Promise.race([fetcher('/cesium/Assets/Textures/NaturalEarthII/0/0/0.jpg', { method: 'HEAD', signal: controller.signal }), deadline]);
    return Boolean(response?.ok && /^image\/jpeg(?:;|$)/i.test(response.headers.get('content-type') ?? ''));
  } catch { return false; }
  finally { clearTimeout(timeout); }
}

export function mountMapStyle(store, { relief, borders, political }, stopPlayback, available) {
  const naturalButton = document.getElementById('map-natural');
  const politicalButton = document.getElementById('map-political');
  const message = document.getElementById('map-style-message');
  let ready = available;
  const apply = (project) => {
    const natural = project.mapStyle === 'natural' && ready;
    if (relief && relief.show !== natural) relief.show = natural;
    if (borders && borders.show !== natural) borders.show = natural;
    if (political.show !== !natural) political.show = !natural;
    naturalButton.disabled = !ready;
    naturalButton.setAttribute('aria-pressed', String(natural));
    politicalButton.setAttribute('aria-pressed', String(!natural));
    message.textContent = !ready ? 'الخريطة الطبيعية غير متاحة؛ تُستخدم السياسية مؤقتًا.' : '';
  };
  const choose = (style) => {
    if (style === 'natural' && !ready) return;
    stopPlayback();
    try { if (!store.update({ mapStyle: style })) message.textContent = 'النمط في الذاكرة فقط؛ صدّر المشروع.'; }
    catch (error) { message.textContent = error.message; }
  };
  naturalButton.addEventListener('click', () => choose('natural'));
  politicalButton.addEventListener('click', () => choose('political'));
  store.subscribe(apply);
  apply(store.get());
  relief?.on?.('tileError', () => { ready = false; stopPlayback(); apply(store.get()); });
}
