/**
 * Pure clock for a *cinematic*, authored effect, not a ballistic simulation.
 * The caller supplies already-computed world positions (for example a muzzle
 * transform and an impact point) and a local upward direction. No weapon,
 * range, guidance, damage or terrain model is implied.
 */
function vector(value, name) {
  if (!Array.isArray(value) || value.length !== 3 || !value.every(Number.isFinite)) throw new Error(`${name} must be a finite 3-vector`);
  return value.slice();
}
const mix = (a, b, t) => a + (b - a) * t;
export function createCinematicShot({ origin, impact, up, flightSeconds, arcMeters = 0, effectSeconds = 2 }) {
  const a = vector(origin, 'origin'), b = vector(impact, 'impact'), u = vector(up, 'up');
  const norm = Math.hypot(...u);
  if (!norm || !Number.isFinite(flightSeconds) || flightSeconds <= 0 || flightSeconds > 120 ||
      !Number.isFinite(effectSeconds) || effectSeconds <= 0 || effectSeconds > 30 ||
      !Number.isFinite(arcMeters) || arcMeters < 0 || arcMeters > 100000) throw new Error('Invalid cinematic shot parameters');
  const direction = u.map(x => x / norm);
  const duration = flightSeconds + effectSeconds;
  return Object.freeze({ duration, sample(time) {
    if (!Number.isFinite(time)) throw new Error('time must be finite');
    if (time < 0) return { phase: 'waiting', position: a.slice(), progress: 0, explosionProgress: 0 };
    if (time < flightSeconds) {
      const progress = time / flightSeconds, arc = 4 * arcMeters * progress * (1 - progress);
      return { phase: 'flight', position: a.map((x, i) => mix(x, b[i], progress) + direction[i] * arc), progress, explosionProgress: 0 };
    }
    if (time < duration) return { phase: 'impact', position: b.slice(), progress: 1, explosionProgress: (time - flightSeconds) / effectSeconds };
    return { phase: 'finished', position: b.slice(), progress: 1, explosionProgress: 1 };
  } });
}

/** List timeline transitions crossed by a forward step. Seeking is silent. */
export function crossedEvents(previous, current, flightSeconds) {
  if (![previous, current, flightSeconds].every(Number.isFinite) || flightSeconds <= 0) throw new Error('Invalid event times');
  if (current < previous) return [];
  return [[0, 'launch'], [flightSeconds, 'impact']].filter(([t]) => previous < t && current >= t).map(([, name]) => name);
}
