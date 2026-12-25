/** Limits of the intro loader, shared by the pre-paint script (BaseLayout.astro) and the module. */
export const LOADER_STORAGE_KEY = 'loader-seen';
/** Times are counted from navigation start (`performance.now()`). */
export const LOADER_MIN_MS = 600;
/** The progress phase ends here at the latest, to leave room for the pixel grid. */
export const LOADER_PROGRESS_END_MS = 1500;
/** With less time than this left, the loader is removed without the pixel grid. */
export const MIN_EXIT_MS = 300;
export const CELL_PX = 36;

export const LOADER_COUNT_MS = 3000;
export const LOADER_HOLD_MS = 600;
export const LOGO_BUILD_MS = 400;
export const LOGO_HOLD_MS = 300;
export const GRID_MS = 400;
export const DISSOLVE_MS = 400;
/** Hard limit, dissolve included. */
export const LOADER_MAX_MS = 5500;

export const LOADER_TOTAL_MS =
  LOADER_COUNT_MS + LOADER_HOLD_MS + LOGO_BUILD_MS + LOGO_HOLD_MS + GRID_MS + DISSOLVE_MS;
/** Without a mounted module by then, the pre-paint script ends the loader. */
export const LOADER_MOUNT_MS = 2000;
/** Below this share of the full durations the loader is not worth showing. */
export const LOADER_MIN_SCALE = 0.5;
/** The only limit counted from navigation: a page that starts later gets no loader. */
export const LOADER_LATEST_START_MS = 2000;
/** Content may stay hidden this long after the loader ends (safety timer of BaseLayout.astro). */
export const MOTION_GRACE_MS = 1000;
