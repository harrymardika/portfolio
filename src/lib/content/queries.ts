/**
 * Data access for pages and layouts. This is the only module in lib/content that touches
 * `astro:content`; everything it returns is already filtered and sorted with the pure helpers.
 * Not importable from unit tests (Astro virtual modules); cover the pure helpers instead.
 */
import { getCollection, getEntry } from 'astro:content';

import { isActiveCertification } from './certifications';
import { resolveMilestoneSource, type MilestoneSource } from './journey';
import { compareDatesDesc, compareRangesDesc, sortedBy } from './ordering';
import { mergeProjects, type ProjectItem } from './project-items';
import { compareProjects, isPublished, pickCaseStudyBody } from './projects';
import { visibleOn, type Surface } from './visibility';

import type {
  Award,
  Certification,
  CvVariant,
  Education,
  Experience,
  Milestone,
  Organization,
  Profile,
  Publication,
  SkillGroup,
  Message,
  Training,
} from './schemas';
import type { GithubRepo } from '@/lib/github/schemas';
import type { Locale } from '@/lib/i18n/locales';

const dataOf = async <T>(entries: Promise<{ data: T }[]>): Promise<T[]> => (await entries).map((e) => e.data);

export async function getProfile(): Promise<Profile> {
  const entry = await getEntry('profile', 'profile');
  if (!entry) throw new Error('content/profile.yaml is missing');
  return entry.data;
}

export async function getExperience(surface: Surface = 'web'): Promise<Experience[]> {
  return sortedBy(visibleOn(await dataOf(getCollection('experience')), surface), compareRangesDesc);
}

export async function getEducation(surface: Surface = 'web'): Promise<Education[]> {
  return sortedBy(visibleOn(await dataOf(getCollection('education')), surface), compareRangesDesc);
}

export async function getTrainings(surface: Surface = 'web'): Promise<Training[]> {
  return sortedBy(visibleOn(await dataOf(getCollection('trainings')), surface), compareRangesDesc);
}

export async function getAwards(surface: Surface = 'web'): Promise<Award[]> {
  return sortedBy(visibleOn(await dataOf(getCollection('awards')), surface), (a, b) =>
    compareDatesDesc(a.date, b.date),
  );
}

/** Papers shown on a surface, newest first (T17.0b). */
export async function getPublications(surface: Surface = 'web'): Promise<Publication[]> {
  return sortedBy(visibleOn(await dataOf(getCollection('publications')), surface), (a, b) =>
    compareDatesDesc(a.date, b.date),
  );
}

/** Active certifications only; `now` is injectable so builds and tests are reproducible. */
export async function getCertifications(now: Date = new Date()): Promise<Certification[]> {
  const active = (await dataOf(getCollection('certifications'))).filter((c) => isActiveCertification(c, now));
  return sortedBy(active, (a, b) => compareDatesDesc(a.issued, b.issued));
}

const byPosition = (a: { position: number }, b: { position: number }): number => a.position - b.position;

/**
 * Skill groups in file order (Astro returns entries sorted by id). With a surface, only the groups shown
 * there; without one, every group (CV variants choose by id).
 */
export async function getSkillGroups(surface?: Surface): Promise<SkillGroup[]> {
  const groups = sortedBy(await dataOf(getCollection('skills')), byPosition);
  return surface ? visibleOn(groups, surface) : groups;
}

/** Journey milestones in file order (oldest first). */
export async function getMilestones(): Promise<Milestone[]> {
  return sortedBy(await dataOf(getCollection('journey')), byPosition);
}

/** Organisations named in content, with their logos; look one up with findOrganization. */
export async function getOrganizations(): Promise<Organization[]> {
  return dataOf(getCollection('organizations'));
}

/** Published projects, featured first. Entries keep their `id` (the file slug) for routing. */
export async function getProjects() {
  const entries = (await getCollection('projects')).filter((entry) => isPublished(entry.data));
  return sortedBy(entries, (a, b) => compareProjects(a.data, b.data));
}

type ProjectEntry = Awaited<ReturnType<typeof getProjects>>[number];

/**
 * The entry whose Markdown body a page renders: the Indonesian translation in projects/id/ when the
 * page is Indonesian and one exists, otherwise the English case study (`isFallback` on /id/ pages).
 */
export async function getCaseStudyBody(project: ProjectEntry, locale: Locale) {
  const translation = locale === 'en' ? undefined : await getEntry('projectTranslations', project.id);
  return pickCaseStudyBody<ProjectEntry | NonNullable<typeof translation>>(project, translation, locale);
}

/** Everything the CV shows (surface `cv`), shared by the general CV and its variants. */
export async function getCvData() {
  const [profile, experience, education, trainings, awards, certifications, skills, publications] = await Promise.all([
    getProfile(),
    getExperience('cv'),
    getEducation('cv'),
    getTrainings('cv'),
    getAwards('cv'),
    getCertifications(),
    getSkillGroups(),
    getPublications('cv'),
  ]);
  return { profile, experience, education, trainings, awards, certifications, skills, publications };
}

/** CV variants in file order (T10.1, D10). */
export async function getCvVariants(): Promise<CvVariant[]> {
  return sortedBy(await dataOf(getCollection('cvVariants')), byPosition);
}

/** Messages people left for the owner, in file order (T9.4); empty until someone has agreed to it. */
export async function getMessages(): Promise<Message[]> {
  return sortedBy(await dataOf(getCollection('messages')), byPosition);
}

/** Milestones with the item each one summarizes, for the Journey section and its detail popovers. */
export async function getJourney(): Promise<{ milestone: Milestone; source: MilestoneSource | null }[]> {
  const [milestones, experience, education, trainings, awards] = await Promise.all([
    getMilestones(),
    dataOf(getCollection('experience')),
    dataOf(getCollection('education')),
    dataOf(getCollection('trainings')),
    dataOf(getCollection('awards')),
  ]);
  const sources = { experience, education, trainings, awards };
  return milestones.map((milestone) => ({ milestone, source: resolveMilestoneSource(milestone, sources) }));
}

/** Repos selected in content/github.yaml, as synced before the build (empty if never synced). */
export async function getGithubRepos(): Promise<GithubRepo[]> {
  return (await getCollection('githubRepos')).map(({ data: { id: _id, ...repo } }) => repo);
}

/** Every project for the Projects page: case studies (with their repo data) and GitHub-only repos. */
export async function getProjectItems(): Promise<ProjectItem[]> {
  const [local, repos] = await Promise.all([getProjects(), getGithubRepos()]);
  return mergeProjects(local, repos);
}
