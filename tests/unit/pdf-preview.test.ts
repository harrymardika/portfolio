import { describe, expect, it } from 'bun:test';

import { assertNoPhoneNumber } from '../../scripts/lib/pdf-preview';

// Made up, and assembled so that no phone-like literal sits in the repository.
const FAKE_NUMBER = ['0', '8', '0'.repeat(10)].join('');
const FILE = 'Harry-Mardika-CV-EN.pdf';

function failure(strings: string[]): string {
  try {
    assertNoPhoneNumber(strings, FILE);
  } catch (error) {
    return (error as Error).message;
  }
  return '';
}

describe('assertNoPhoneNumber', () => {
  it('passes text without a phone number, including dates and amounts', () => {
    expect(failure(['Harry', ' ', 'Mardika', '2021 - 2025', '08-10-2024', 'Rp 62 000 000'])).toBe('');
  });

  it('rejects a phone number, also one split over several text items', () => {
    expect(failure(['Phone:', FAKE_NUMBER])).toContain(FILE);
    expect(failure([...FAKE_NUMBER].flatMap((digit) => [digit, ' ']))).toContain(FILE);
  });

  it('names the file but never the number or the text', () => {
    const message = failure(['Secret line', FAKE_NUMBER]);
    expect(message).toContain('phone number');
    expect(message).not.toContain(FAKE_NUMBER.slice(0, 4));
    expect(message).not.toContain('Secret line');
  });
});
