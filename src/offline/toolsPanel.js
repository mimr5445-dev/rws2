// The tools occupy a separate grid row, never an overlay over the map.
export function mountToolsPanel() {
  const toggle = document.getElementById('tools-toggle');
  const close = document.getElementById('tools-close');
  const panel = document.getElementById('tools-panel');
  const setOpen = (open) => {
    panel.hidden = !open;
    toggle.hidden = open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      panel.scrollTop = 0;
      close.focus({ preventScroll: true });
    } else toggle.focus({ preventScroll: true });
  };
  toggle.addEventListener('click', () => setOpen(true));
  close.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      setOpen(false);
    }
  });
  return {
    open: () => setOpen(true),
    observeScene(viewer) {
      const resize = () => {
        if (viewer.isDestroyed()) return;
        viewer.resize();
        viewer.scene.requestRender();
      };
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(resize);
      observer.observe(document.getElementById('map-area'));
      window.addEventListener('pagehide', (event) => {
        if (!event.persisted) observer.disconnect();
      });
    },
  };
}
