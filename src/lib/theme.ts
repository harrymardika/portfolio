/**
 * Light/dark theme choice (docs/03-design-system.md §2).
 * Dark is the default for everyone (D28); a click on the toggle stores an explicit choice.
 */
export type Theme = 'light' | 'dark';

/**
 * Where a page stands in the room gradient (ADR 0018): the home page walks all of it ('flow');
 * other pages stand at one point (About at the jade top, Statistics and 404 at the indigo bottom).
 */
export type RoomPoint = 'flow' | 'top' | 'mid' | 'bottom';

/** localStorage key, shared with the inline pre-paint script in BaseLayout. */
export const THEME_STORAGE_KEY = 'theme';

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

/** The theme actually shown: the stored choice, otherwise dark (the OS preference is not consulted). */
export function effectiveTheme(stored: unknown): Theme {
  return isTheme(stored) ? stored : 'dark';
}

/** The theme a toggle click switches to. */
export function toggledTheme(current: Theme): Theme {
  return current === 'dark' ? 'light' : 'dark';
}
