import { describe, expect, it } from 'bun:test';

import { effectiveTheme, isTheme, toggledTheme } from '@/lib/theme';

describe('theme', () => {
  it('uses a stored choice', () => {
    expect(effectiveTheme('light')).toBe('light');
    expect(effectiveTheme('dark')).toBe('dark');
  });

  it('is dark when nothing valid is stored (the OS preference is not consulted)', () => {
    expect(effectiveTheme(null)).toBe('dark');
    expect(effectiveTheme(undefined)).toBe('dark');
    expect(effectiveTheme('purple')).toBe('dark');
  });

  it('toggles between light and dark', () => {
    expect(toggledTheme('light')).toBe('dark');
    expect(toggledTheme('dark')).toBe('light');
  });

  it('recognizes valid themes only', () => {
    expect(isTheme('dark')).toBe(true);
    expect(isTheme('system')).toBe(false);
  });
});
