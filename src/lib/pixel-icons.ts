/**
 * The 8×8 pixel icons of the navigation pill (docs/13-v2-fidelity.md). Each grid uses the same format as
 * LOGO_GRID: eight rows of eight characters, "1" is a filled square. The logo is the shared grid, not a copy.
 */
import { LOGO_GRID } from '@/lib/brand/logo';
import type { UiKey } from '@/lib/i18n';

export const PIXEL_ICONS = {
  logo: LOGO_GRID,
  face: ['00000000', '01100110', '01100110', '00000000', '10000001', '01000010', '00111100', '00000000'],
  heart: ['00000000', '01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000'],
  arrow: ['00000000', '00010000', '00011000', '11111100', '11111110', '11111100', '00011000', '00010000'],
  envelope: ['00000000', '11111111', '11000011', '10100101', '10011001', '10000001', '11111111', '00000000'],
  aksara: ['00000000', '00111100', '00100100', '01000010', '01111110', '00000100', '00001000', '00010000'],
  gear: ['00011000', '10100101', '01111110', '11000011', '11000011', '01111110', '10100101', '00011000'],
} satisfies Readonly<Record<string, readonly string[]>>;

export interface PillSection {
  readonly label: UiKey;
  readonly icon: keyof typeof PIXEL_ICONS;
}

/** The pill label and icon for each section, keyed by the section's `data-pill` (or heading) name. */
export const PILL_SECTIONS: Readonly<Record<string, PillSection>> = {
  hero: { label: 'pill.hello', icon: 'logo' },
  about: { label: 'pill.hello', icon: 'face' },
  work: { label: 'pill.work', icon: 'arrow' },
  how: { label: 'pill.how', icon: 'gear' },
  journey: { label: 'pill.journey', icon: 'aksara' },
  messages: { label: 'pill.words', icon: 'heart' },
  contact: { label: 'pill.contact', icon: 'envelope' },
};

/** The key that names a section: `data-pill`, else its `aria-labelledby` heading without `-title`, else its id. */
export function sectionKey(dataPill: string | undefined, labelledby: string | null, id: string): string {
  if (dataPill) return dataPill;
  if (labelledby) return labelledby.replace(/-title$/, '');
  return id;
}
