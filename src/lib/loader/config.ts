/** Limits of the intro loader, shared by the pre-paint script (BaseLayout.astro) and the module. */
export const LOADER_STORAGE_KEY = 'loader-seen';
/** Times are counted from navigation start (`performance.now()`). */
export const LOADER_MIN_MS = 600;
/** The progress phase ends here at the latest, to leave room for the pixel grid. */
export const LOADER_PROGRESS_END_MS = 1500;
/** The page is fully uncovered here at the latest, dissolve included. */
export const LOADER_MAX_MS = 2500;
export const GRID_MS = 300;
export const DISSOLVE_MS = 700;
/** With less time than this left, the loader is removed without the pixel grid. */
export const MIN_EXIT_MS = 300;
export const CELL_PX = 36;
