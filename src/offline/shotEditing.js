import { cameraBookmark, MAX_BOOKMARKS } from './cameraBookmarks.js';

export function duplicateShot(shots, index) {
  if (!Array.isArray(shots) || shots.length >= MAX_BOOKMARKS) throw new Error('الحد الأقصى 20 لقطة.');
  if (!Number.isInteger(index) || !shots[index]) throw new Error('اللقطة غير موجودة.');
  const suffix = ' نسخة';
  const original = shots[index];
  const copy = cameraBookmark(original.name.slice(0, 80 - suffix.length).trimEnd() + suffix, original);
  return [...shots.slice(0, index + 1), copy, ...shots.slice(index + 1)];
}

export function updateShot(name, original, timing, contentIds, pose) {
  const newPose = pose === undefined ? {} : { lon: pose?.lon, lat: pose?.lat, height: pose?.height, heading: pose?.heading, pitch: pose?.pitch, roll: pose?.roll };
  return cameraBookmark(name, { ...original, ...newPose, ...timing, contentIds });
}
