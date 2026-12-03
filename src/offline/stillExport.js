export function exportSize(width, height) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) throw new Error('لا توجد صورة جاهزة.');
  const scale = Math.min(1, 4096 / width, 4096 / height, Math.sqrt(8_000_000 / (width * height)));
  return { width: Math.max(1, Math.floor(width * scale)), height: Math.max(1, Math.floor(height * scale)) };
}

export async function scenePng(source, credits) {
  const size = exportSize(source.width, source.height);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('تعذّر تجهيز الصورة.');
  ctx.font = '12px sans-serif';
  const words = `${credits} · WGS84 ellipsoid / no elevation`.split(/\s+/);
  const lines = []; let line = '';
  for (const word of words) {
    if (line && ctx.measureText(`${line} ${word}`).width > size.width - 24) { lines.push(line); line = word; }
    else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  canvas.width = size.width;
  canvas.height = size.height + 16 + lines.length * 17;
  ctx.drawImage(source, 0, 0, size.width, size.height);
  ctx.fillStyle = '#06111e'; ctx.fillRect(0, size.height, canvas.width, canvas.height - size.height);
  ctx.fillStyle = '#afc9c7'; ctx.font = '12px sans-serif'; ctx.direction = 'ltr';
  for (const [index, text] of lines.entries()) ctx.fillText(text, 12, size.height + 19 + index * 17);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('تعذّر ترميز PNG.')), 'image/png');
  });
}

export function mountStillExport(renderer, viewer, credits, stopPlayback) {
  const button = document.getElementById('export-png');
  const message = document.getElementById('export-message');
  button.addEventListener('click', async () => {
    button.disabled = true;
    message.textContent = 'جارٍ تجهيز الصورة…';
    try {
      stopPlayback(); renderer.camera.cancelFlight();
      const result = await renderer.whenSettled({ timeoutMs: 15000 });
      if (result.state !== 'settled') throw new Error('المشهد لم يكتمل تحميله بعد؛ أعد المحاولة.');
      await renderer.frame.renderOnce({ timeoutMs: 5000 });
      const blob = await scenePng(viewer.scene.canvas, credits);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a'); link.href = url;
      link.download = `rws2-scene-${new Date().toISOString().replace(/[:.]/g, '-')}.png`;
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      message.textContent = 'تم طلب تنزيل PNG.';
    } catch (error) { message.textContent = `تعذّر التصدير: ${error.message}`; }
    finally { button.disabled = false; }
  });
}
