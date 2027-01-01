import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';

const dockerfile = readFileSync('docker/Dockerfile', 'utf8');
const workflow = readFileSync('.github/workflows/deploy.yml', 'utf8');

// The scheduled deploy refreshes data that is not in the repo (GitHub projects, today's date). Docker reuses
// the cached site build while the commit is the same, unless a build argument above it changes (T23.4).
describe('the scheduled deploy builds the site again', () => {
  it('passes a value that is new on every run', () => {
    expect(workflow).toContain('BUILD_ID=${{ github.run_id }}');
  });

  it('declares it above the site build, and below the slow install steps that should stay cached', () => {
    const argument = dockerfile.indexOf('ARG BUILD_ID');
    expect(argument).toBeGreaterThan(dockerfile.indexOf('playwright install'));
    expect(argument).toBeLessThan(dockerfile.indexOf('bun run build'));
  });
});
