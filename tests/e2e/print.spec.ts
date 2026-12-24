import { expect, test } from '@playwright/test';

import { localize } from '../../src/lib/content/localize';
import { PHONE_PATTERN } from '../../src/lib/security/contact';
import { UI, type UiKey } from '../../src/lib/i18n/ui';
import { cvVariants, publishedCaseStudies } from './helpers';

for (const [path, headings] of [
  [
    '/print/cv/',
    [
      'Summary',
      'Education',
      'Skills',
      'Experience',
      'Publications',
      'Leadership & teaching',
      'Training',
      'Awards',
      'Certifications',
    ],
  ],
  [
    '/id/print/cv/',
    [
      'Ringkasan',
      'Pendidikan',
      'Keahlian',
      'Pengalaman',
      'Publikasi',
      'Kepemimpinan & mengajar',
      'Pelatihan',
      'Penghargaan',
      'Sertifikasi',
    ],
  ],
] as const) {
  test(`${path} is an ATS-friendly CV page`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Harry Mardika');
    expect(await page.locator('h2').allTextContents()).toEqual([...headings]);
    // No photos or charts: ATS parsers only read text.
    await expect(page.locator('img, canvas, svg')).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    expect(await page.content()).not.toMatch(PHONE_PATTERN);
    // Key results marked **like this** in content/ are bold, and no marker is left as text.
    expect(await page.locator('.cv .cv-entry li strong').count()).toBeGreaterThan(5);
    await expect(page.locator('.cv section').first().locator('p strong').first()).toBeVisible();
    expect(await page.locator('.cv').innerText()).not.toContain('**');
  });
}

test('the CV text is black, not the theme green', async ({ page }) => {
  await page.goto('/print/cv/');
  for (const selector of ['.cv', '.cv h1', '.cv h2', '.cv li']) {
    await expect(page.locator(selector).first()).toHaveCSS('color', 'rgb(0, 0, 0)');
  }
});

test('the CV always prints in the light theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/print/cv/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('the CV lists contacts as readable text and hides expired certifications', async ({ page }) => {
  await page.goto('/print/cv/');
  const contacts = page.locator('.cv-contacts');
  await expect(contacts).toContainText('harrymardika48@gmail.com');
  await expect(contacts).toContainText('linkedin.com/in/harry-mardika');
  await expect(contacts).toContainText('github.com/harrymardika');
  await expect(page.locator('body')).not.toContainText('Azure AI Engineer');
});

for (const path of ['/print/portfolio/', '/id/print/portfolio/']) {
  test(`${path} has the cover, profile, journey, featured projects, more projects, and contact pages`, async ({
    page,
  }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Harry Mardika');
    // Cover + profile + journey + 3 featured (Decklify on two pages) + 2 × more projects + skills/contact.
    await expect(page.locator('.pf-page')).toHaveCount(10);
    // T17.4: a cover and a result on each featured page, and on every case study card.
    for (const project of await page.locator('.pf-project').all())
      await expect(project.locator('.pf-shots img')).toHaveCount(2);
    // Nothing is cut off at the bottom of a page or a column.
    const cut = await page
      .locator('.pf-page, .pf-body')
      .evaluateAll(
        (boxes) =>
          boxes.filter(
            (box) => box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1,
          ).length,
      );
    expect(cut).toBe(0);
    await expect(page.getByRole('img', { name: 'Harry Mardika' })).toBeVisible();
    await expect(page.locator('.pf-journey li')).toHaveCount(5);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    expect(await page.content()).not.toMatch(PHONE_PATTERN);
  });
}

test('the portfolio lists every non-featured project on the "more projects" page @fixture', async ({
  page,
}) => {
  await page.goto('/print/portfolio/');
  // Every published case study beyond the (up to) three featured pages, plus the 2 GitHub fixture
  // entries; the grid holds at most 16 (PortfolioDocument MORE_LIMIT).
  const projects = publishedCaseStudies();
  const featuredPages = Math.min(3, projects.filter((project) => project.featured).length);
  await expect(page.locator('.pf-grid li')).toHaveCount(Math.min(16, projects.length + 2 - featuredPages));
});

test('the GPA uses the decimal separator of the language', async ({ page }) => {
  await page.goto('/print/cv/');
  await expect(page.locator('.cv')).toContainText('GPA 3.99/4.00');
  await page.goto('/id/print/cv/');
  await expect(page.locator('.cv')).toContainText('IPK 3,99/4,00');
  await expect(page.locator('.cv')).not.toContainText('3.99');
});

test('awards and certifications are plain one-line lists, so bold stays meaningful', async ({ page }) => {
  await page.goto('/print/cv/');
  for (const heading of ['Awards', 'Certifications']) {
    const section = page.locator('.cv section').filter({ has: page.getByRole('heading', { name: heading }) });
    await expect(section.locator('li').first()).toBeVisible();
    await expect(section.locator('strong')).toHaveCount(0);
  }
});

/** Heading of each CV section a variant can order (CvDocument.astro). */
const SECTION_HEADINGS: Record<string, UiKey> = {
  education: 'about.education',
  skills: 'about.skills',
  experience: 'about.experience',
  projects: 'cv.projects',
  publications: 'about.publications',
  leadership: 'about.leadership',
  training: 'about.training',
  awards: 'about.awards',
  certifications: 'about.certifications',
};
/** Sections a variant may leave out when nothing in them matches its focus. */
const OPTIONAL_SECTIONS = new Set(['leadership', 'training', 'certifications']);

for (const variant of cvVariants()) {
  for (const locale of ['en', 'id'] as const) {
    const path = `${locale === 'en' ? '' : '/id'}/print/cv/${variant.id}/`;
    test(`${path} is the ${variant.id} CV: its role line and its section order`, async ({ page }) => {
      await page.goto(path);
      const t = UI[locale];
      await expect(page.locator('.cv-role')).toHaveText(localize(variant.role, locale));
      const actual = await page.locator('.cv h2').allTextContents();
      const expected = [
        t['cv.summary'],
        ...variant.sections.map((section) => t[SECTION_HEADINGS[section] ?? 'cv.summary']),
      ];
      expect(actual).toEqual(expected.filter((heading) => actual.includes(heading)));
      for (const section of variant.sections.filter((section) => !OPTIONAL_SECTIONS.has(section)))
        expect(actual).toContain(t[SECTION_HEADINGS[section] ?? 'cv.summary']);
      await expect(page.locator('img, canvas, svg')).toHaveCount(0);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
      expect(await page.content()).not.toMatch(PHONE_PATTERN);
      expect(await page.locator('.cv').innerText()).not.toContain('**');
      // Selected projects (T16.5): one line per case study, linked to its page in the CV's language.
      const projects = page
        .locator('.cv section')
        .filter({ has: page.getByRole('heading', { name: t['cv.projects'] }) });
      const slugs = variant.sections.includes('projects') ? (variant.projects ?? []) : [];
      await expect(projects.locator('li')).toHaveCount(slugs.length);
      for (const [index, slug] of slugs.entries())
        await expect(projects.locator('li a').nth(index)).toHaveAttribute(
          'href',
          new RegExp(`^https?://[^/]+${locale === 'en' ? '' : '/id'}/projects/${slug}/$`),
        );
    });
  }
}
