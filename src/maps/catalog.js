/**
 * Map-stack ids the official scene document may reference. This is the
 * upstream provider catalogue without the application's labels/state.
 */
export const MAP_STACKS = Object.freeze([
  { id: 'photoreal', kind: 'photoreal', requiresIon: false },
  { id: 'bing-aerial', kind: 'ion', style: 2, requiresIon: true },
  { id: 'bing-labels', kind: 'ion', style: 3, requiresIon: true },
  { id: 'esri-imagery', kind: 'esri-imagery', requiresIon: false },
  { id: 'osm', kind: 'osm', requiresIon: false },
]);
