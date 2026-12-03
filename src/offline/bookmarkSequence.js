import { cameraBookmark, bookmarkFlight, MAX_BOOKMARKS } from './cameraBookmarks.js';

export function sequenceTiming(durationS, holdS) {
  if (!Number.isFinite(durationS) || durationS < 0.5 || durationS > 30 ||
      !Number.isFinite(holdS) || holdS < 0 || holdS > 30)
    throw new Error('زمن الانتقال من 0.5 إلى 30 ثانية، والتوقف من 0 إلى 30 ثانية.');
  return { durationS, holdS };
}

/** Owns only its own flight and hold timer. Stop immediately settles both. */
export function createBookmarkSequence(camera, { onState = () => {}, setTimer = setTimeout, clearTimer = clearTimeout } = {}) {
  let active = null;
  function stop() {
    if (!active) return;
    const run = active;
    active = null;
    run.stopped = true;
    run.releaseHold?.();
    run.flight?.cancel();
    onState({ playing: false, reason: 'stopped' });
  }
  async function play(bookmarks, timing = { durationS: 2, holdS: 2 }) {
    const { durationS, holdS } = sequenceTiming(timing.durationS, timing.holdS);
    if (!Array.isArray(bookmarks) || !bookmarks.length || bookmarks.length > MAX_BOOKMARKS)
      throw new Error('احفظ لقطة واحدة على الأقل قبل التشغيل.');
    const shots = bookmarks.map((b) => cameraBookmark(b.name, b));
    stop();
    const run = { stopped: false, flight: null, releaseHold: null };
    active = run;
    let reason = 'complete';
    try {
      for (const [index, shot] of shots.entries()) {
        if (run.stopped) break;
        onState({ playing: true, index, count: shots.length, name: shot.name });
        if (run.stopped) break;
        const { destination, options } = bookmarkFlight(shot);
        run.flight = camera.flyTo(destination, { ...options, durationS: shot.durationS ?? durationS });
        // Only the owned flight is ever cancelled, not a subsequent user flight.
        const result = await run.flight.done;
        run.flight = null;
        if (run.stopped) break;
        if (result !== 'complete') { reason = 'cancelled'; break; }
        const shotHoldS = shot.holdS ?? holdS;
        if (shotHoldS > 0) await new Promise((resolve) => {
          const timer = setTimer(() => { run.releaseHold = null; resolve(); }, shotHoldS * 1000);
          run.releaseHold = () => { clearTimer(timer); run.releaseHold = null; resolve(); };
        });
      }
    } catch (error) {
      reason = 'error';
      throw error;
    } finally {
      if (active === run) {
        active = null;
        run.releaseHold?.();
        onState({ playing: false, reason });
      }
    }
    return run.stopped ? 'stopped' : reason;
  }
  return { play, stop, get playing() { return active !== null; } };
}
