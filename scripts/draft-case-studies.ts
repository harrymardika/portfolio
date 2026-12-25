#!/usr/bin/env bun
/**
 * Draft case studies for new portfolio projects (a repository, or a group of repositories) with AI and
 * open one pull request each (T8.2, ADR 0013, 0016). Runs in .github/workflows/case-study-drafts.yml.
 *   bun run drafts --dry-run     print the drafts, push nothing
 * Env: DRAFT_GEMINI_API_KEY (first choice), DRAFT_GROQ_API_KEY (fallback; ADR 0015), GITHUB_TOKEN (API rate limit; in CI
 *      also used by git and `gh` to push the branch and open the pull request).
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

import { load } from 'js-yaml';

import { parseFrontmatter } from '../src/lib/content/frontmatter';
import { pruneEmpty } from '../src/lib/content/yaml';
import {
  draftBranch,
  gemini,
  groq,
  picturesGemini,
  picturesGroq,
  runDrafts,
  type Provider,
  type PublishedDraft,
  type RunIO,
} from '../src/lib/drafts';
import { fetchPublicRepos, fetchReadme, githubConfigSchema } from '../src/lib/github';
import { VISUAL_KINDS } from '../src/lib/visuals/canvas';
import { visualsPath } from '../src/lib/visuals/load';

const ROOT = join(import.meta.dir, '..');
const PROJECTS = join(ROOT, 'content/projects');
const DRY_RUN = process.argv.includes('--dry-run');
const env = (name: string): string | undefined => process.env[name] || undefined;

/**
 * Run a command with a minimal environment: the API keys stay in this process, so the content tests
 * (which read model-written files), git, and gh never see them. Only gh gets the GitHub token.
 * Throws with the command's output (never the environment) when it fails.
 */
function sh(command: string[], input?: string): string {
  const env: Record<string, string> = { PATH: process.env['PATH'] ?? '', HOME: process.env['HOME'] ?? '' };
  if (command[0] === 'gh' && process.env['GH_TOKEN']) env['GH_TOKEN'] = process.env['GH_TOKEN'];
  const result = Bun.spawnSync(command, {
    cwd: ROOT,
    env,
    stdin: input === undefined ? 'ignore' : Buffer.from(input),
  });
  if (result.exitCode !== 0) {
    throw new Error(
      `${command.slice(0, 3).join(' ')} failed: ${result.stderr.toString().trim().slice(-500)}`,
    );
  }
  return result.stdout.toString();
}

/** A workflow annotation. Escaped, so text from a tool or a model cannot start a workflow command. */
function warn(message: string): void {
  const escaped = message.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
  console.log(`::warning::${escaped}`);
}

/** Tools the site knows by name; a picture may only mention one that the README mentions, too. */
async function toolNames(): Promise<string[]> {
  const { groups } = load(await readFile(join(ROOT, 'content/skills.yaml'), 'utf8')) as {
    groups: { items: { en: string }[] }[];
  };
  const files = (await readdir(PROJECTS)).filter((name) => name.endsWith('.md'));
  const tags = await Promise.all(
    files.map(async (name) => {
      const { data } = parseFrontmatter(await readFile(join(PROJECTS, name), 'utf8'));
      return (data as { tags?: string[] }).tags ?? [];
    }),
  );
  const skills = groups.flatMap((group) => group.items.flatMap((item) => item.en.split(/[/(),]/)));
  // Shorter names (Go, C++) are also ordinary words or letters; with a capital they are checked anyway.
  return [...new Set([...skills, ...tags.flat()].map((name) => name.trim()))].filter(
    (name) => name.length > 3,
  );
}

const config = githubConfigSchema.parse(
  pruneEmpty(load(await readFile(join(ROOT, 'content/github.yaml'), 'utf8'))),
);
const token = env('GITHUB_TOKEN');
const providers: Provider[] = [];
/** The same models with the answer format of the pictures (T20.5). */
const pictureProviders: Provider[] = [];
const geminiKey = env('DRAFT_GEMINI_API_KEY');
const groqKey = env('DRAFT_GROQ_API_KEY');
if (geminiKey) {
  providers.push(gemini(geminiKey));
  pictureProviders.push(picturesGemini(geminiKey));
}
if (groqKey) {
  providers.push(groq(groqKey));
  pictureProviders.push(picturesGroq(groqKey));
}

function prBody(draft: PublishedDraft, withPictures: boolean): string {
  const dropped = draft.droppedMetrics
    ? `\n> ${draft.droppedMetrics} angka dari jawaban AI dibuang karena tidak tertulis di README.\n`
    : '';
  const links = draft.repos.map((repo) => `[${repo.name}](${repo.html_url})`).join(', ');
  const source =
    draft.repos.length > 1
      ? `proyek **${draft.name}**, ditulis oleh ${draft.provider} (\`${draft.model}\`) pada ${draft.date} dari README ${draft.repos.length} repo: ${links}`
      : `**${links}**, ditulis oleh ${draft.provider} (\`${draft.model}\`) pada ${draft.date} dari README repo`;
  const folder = `content/media/projects/${draft.slug}`;
  const pictures = withPictures
    ? `- [ ] Tiga gambar di \`${folder}/\` (tab *Files changed*): langkah di diagram dan daftar hasil sesuai kenyataan. Kata-katanya dari AI. Angka dan kata berhuruf besar (nama) sudah dicek ada di README; kata lain, dan apakah nama itu dipakai dengan benar, belum. Untuk mengubah: sunting \`visuals.yaml\` **dan** \`alt\` di \`images\` studi kasusnya, lalu \`bun run visuals ${draft.slug}\`.`
    : `- [ ] **Gambar belum ada.** Buat \`${folder}/visuals.yaml\` lalu \`bun run visuals ${draft.slug}\`, dan daftarkan ketiganya dengan \`alt\` di \`images\` pada frontmatter (docs/04); tes menolak studi kasus terbit tanpa gambar.`;
  return `Draf studi kasus otomatis untuk ${source}. File: \`content/projects/${draft.slug}.md\` dan terjemahannya \`content/projects/id/${draft.slug}.md\`.
${dropped}
**Merge PR ini = studi kasus langsung tayang** di situs (±20 menit setelah merge). Sebelum merge:

- [ ] Fakta, angka, dan peran sesuai kenyataan (AI hanya membaca README).
- [ ] Ringkasan dan isi bahasa Indonesia terdengar wajar.
${pictures}
- [ ] Tambahkan metrik atau tautan demo jika ada (✏️ Edit file di tab *Files changed*).

Belum siap tayang? Biarkan PR ini terbuka dulu. Tutup PR ini tanpa merge jika repo tidak perlu studi kasus; jalankan workflow lagi untuk membuat draf baru setelah branch-nya dihapus. Lihat ADR 0013.`;
}

/** Writes the case study with its pictures; false (and nothing left behind) when they cannot be made. */
async function writePictures(draft: PublishedDraft, file: string): Promise<boolean> {
  if (!draft.pictures) return false;
  const visuals = visualsPath(ROOT, draft.slug);
  try {
    // Only now, so the many runs without a new project do not download a browser.
    if (process.env['CI']) sh(['bunx', 'playwright', 'install', '--with-deps', 'chromium']);
    await mkdir(dirname(visuals), { recursive: true });
    await writeFile(visuals, draft.pictures.visuals);
    await writeFile(file, draft.pictures.markdown);
    sh(['bun', 'run', 'visuals', draft.slug]);
    sh(['bun', 'test', 'tests/unit/content', 'tests/unit/visuals']);
    return true;
  } catch (error) {
    warn(`drafts: ${draft.name}: no pictures (${(error as Error).message})`);
    await rm(dirname(visuals), { recursive: true, force: true });
    await writeFile(file, draft.markdown);
    return false;
  }
}

async function publish(draft: PublishedDraft): Promise<void> {
  const file = join(PROJECTS, `${draft.slug}.md`);
  const fileId = join(PROJECTS, 'id', `${draft.slug}.md`);
  if (DRY_RUN) {
    console.log(`\n===== ${draft.slug}.md (${draft.provider}) =====\n${draft.markdown}`);
    console.log(`\n===== id/${draft.slug}.md =====\n${draft.markdownId}`);
    console.log(`\n===== visuals.yaml =====\n${draft.pictures?.visuals ?? '(none)'}`);
    return;
  }
  const media = dirname(visualsPath(ROOT, draft.slug));
  if (existsSync(media)) throw new Error(`${media} exists without a case study`);
  const branch = draftBranch(draft.slug);
  sh(['git', 'switch', '--quiet', '-c', branch, 'origin/main']);
  try {
    await writeFile(file, draft.markdown);
    await writeFile(fileId, draft.markdownId);
    // The content checks the build runs: schema, unique ids, no phone numbers.
    sh(['bun', 'test', 'tests/unit/content']);
    const withPictures = await writePictures(draft, file);
    const pictures = ['visuals.yaml', ...VISUAL_KINDS.map((kind) => `${kind}.webp`)];
    sh(['git', 'add', file, fileId, ...(withPictures ? pictures.map((name) => join(media, name)) : [])]);
    sh([
      'git',
      '-c',
      'user.name=github-actions[bot]',
      '-c',
      'user.email=41898282+github-actions[bot]@users.noreply.github.com',
      'commit',
      '--quiet',
      '-m',
      `content(projects): add an AI draft case study for ${draft.name}`,
    ]);
    sh(['git', 'push', '--quiet', 'origin', branch]);
    let url: string;
    try {
      url = sh(
        [
          'gh',
          'pr',
          'create',
          '--base',
          'main',
          '--head',
          branch,
          '--label',
          'ai-draft',
          '--title',
          `AI draft: case study for ${draft.name}`,
          '--body-file',
          '-',
        ],
        prBody(draft, withPictures),
      ).trim();
    } catch (error) {
      // A pushed branch without a pull request would make every later run skip this repo.
      sh(['git', 'push', '--quiet', 'origin', '--delete', branch]);
      throw error;
    }
    console.log(`drafts: opened ${url}`);
  } finally {
    // A committed draft lives on its branch; an unfinished one must not linger in main's working tree.
    await rm(file, { force: true });
    await rm(fileId, { force: true });
    await rm(media, { recursive: true, force: true });
    sh(['git', 'checkout', '--quiet', '--force', 'main']);
  }
}

if (!DRY_RUN && providers.length > 0) {
  sh(['git', 'fetch', '--quiet', 'origin', 'main']);
  sh([
    'gh',
    'label',
    'create',
    'ai-draft',
    '--color',
    'f2b134',
    '--description',
    'AI-written draft, needs review',
    '--force',
  ]);
}

const io: RunIO = {
  listRepos: () => fetchPublicRepos(config.username, { token }),
  readme: (repo) => fetchReadme(config.username, repo.name, { token }),
  existing: async () =>
    Promise.all(
      (await readdir(PROJECTS))
        .filter((name) => name.endsWith('.md'))
        .map(async (name) => {
          const data = parseFrontmatter(await readFile(join(PROJECTS, name), 'utf8')).data as {
            links?: { repo?: string };
          };
          return { slug: name.replace(/\.md$/, ''), repo: data.links?.repo };
        }),
    ),
  draftBranches: async () => {
    try {
      return sh(['git', 'ls-remote', '--heads', 'origin', 'drafts/case-study-*'])
        .split('\n')
        .flatMap((line) => (line.includes('refs/heads/') ? [line.split('refs/heads/')[1] ?? ''] : []));
    } catch (error) {
      warn(`drafts: could not list draft branches (${(error as Error).message})`);
      return [];
    }
  },
  publish,
  log: (message) => console.log(message),
  warn,
  today: () => new Date().toISOString().slice(0, 10),
};
const summary = await runDrafts(config, providers, io, {
  providers: pictureProviders,
  toolNames: await toolNames(),
});
if (providers.length === 0) {
  console.log(
    '::warning::drafts: set DRAFT_GEMINI_API_KEY and/or DRAFT_GROQ_API_KEY as repository secrets (ADR 0015)',
  );
}
console.log(`drafts: ${summary.drafted.length} drafted, ${summary.skipped.length} skipped`);
