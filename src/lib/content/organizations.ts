/**
 * Match the organisation names written in content files to content/organizations.yaml.
 */
import type { Organization } from './schemas';

/** The entry listing this name, exactly (surrounding whitespace aside); undefined when there is none. */
export function findOrganization(name: string, list: Organization[]): Organization | undefined {
  const wanted = name.trim();
  return list.find((organization) => organization.names.includes(wanted));
}
