/**
 * Match the organisation names written in content files to content/organizations.yaml.
 */
import type { Organization } from './schemas';

/** The entry listing this name, exactly (surrounding whitespace aside); undefined when there is none. */
export function findOrganization(name: string, list: Organization[]): Organization | undefined {
  const wanted = name.trim();
  return list.find((organization) => organization.names.includes(wanted));
}

/**
 * The names the home page lists, from experience items in display order: each organisation once, directly
 * followed by the programmes (`program`) held there, also once each.
 */
export function organizationNames(items: readonly { organization: string; program?: string | undefined }[]): string[] {
  const programs = new Map<string, string[]>();
  for (const { organization, program } of items) {
    const list = programs.get(organization) ?? [];
    programs.set(organization, program ? [...list, program] : list);
  }
  return [...new Set([...programs].flatMap(([organization, list]) => [organization, ...list]))];
}
