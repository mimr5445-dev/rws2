/** Best-effort screen-space stacking for nearby labels, without changing saved geography. */
export function layoutLabels(anchors, width, height) {
  const boxes = [], result = new Map();
  const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  for (const { id, x, y, textWidth } of anchors) {
    if (![x, y, textWidth, width, height].every(Number.isFinite) || width <= 0 || height <= 0 || x < 0 || x > width || y < 0 || y > height) continue;
    const w = Math.min(Math.max(textWidth + 18, 30), width), h = 26;
    const centerX = Math.max(w / 2, Math.min(width - w / 2, x));
    let chosen;
    for (const desired of [-14, -42, -70, -98, 28, 56, 84, 112]) {
      const bottom = Math.max(h, Math.min(height, y + desired));
      const box = { left: centerX - w / 2, right: centerX + w / 2, top: bottom - h, bottom };
      if (!boxes.some(other => overlaps(box, other))) { chosen = { box, y: bottom - y }; break; }
    }
    if (!chosen) {
      const bottom = Math.max(h, Math.min(height, y - 14));
      chosen = { box: { left: centerX - w / 2, right: centerX + w / 2, top: bottom - h, bottom }, y: bottom - y };
    }
    boxes.push(chosen.box); result.set(id, { x: centerX - x, y: chosen.y });
  }
  return result;
}
