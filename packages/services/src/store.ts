import type { ProjectDocument } from '@framekit/contracts';
import { rivaFixture, testUsers } from '@framekit/fixtures';

export interface ConnectionGrant {
  id: string;
  accountId: string;
  oauthClientId: string;
  scopes: string[];
  revokedAt: string | null;
  projectIds: Array<{ projectId: string; allowRead: boolean; allowPropose: boolean }>;
}

export interface AuthContext {
  accountId: string;
  connectionId: string;
  scopes: string[];
}

const projects = new Map<string, ProjectDocument & { ownerId: string }>([
  [
    rivaFixture.projectId,
    { ...structuredClone(rivaFixture), ownerId: testUsers[0].id },
  ],
  [
    'pj_stride',
    {
      projectId: 'pj_stride',
      name: 'Stride',
      revision: 3,
      schemaVersion: 1,
      rendererVersion: 'pilot-1',
      ownerId: testUsers[1].id,
      sets: [
        {
          platform: 'ios',
          locale: 'en',
          screens: [
            { screenId: 'sc_1', title: 'Morning run', position: 1 },
            { screenId: 'sc_2', title: 'Track progress', position: 2 },
          ],
        },
      ],
    },
  ],
]);

const grants = new Map<string, ConnectionGrant>();

export function seedGrant(accountIndex: 0 | 1, clientId: string) {
  const user = testUsers[accountIndex];
  const id = `conn_${user.id}_${Date.now()}`;
  const grant: ConnectionGrant = {
    id,
    accountId: user.id,
    oauthClientId: clientId,
    scopes: ['projects.read'],
    revokedAt: null,
    projectIds:
      accountIndex === 0
        ? [{ projectId: 'pj_riva', allowRead: true, allowPropose: false }]
        : [{ projectId: 'pj_stride', allowRead: true, allowPropose: false }],
  };
  grants.set(id, grant);
  return grant;
}

export function getGrant(connectionId: string) {
  const g = grants.get(connectionId);
  if (!g || g.revokedAt) return null;
  return g;
}

export function revokeGrant(connectionId: string) {
  const g = grants.get(connectionId);
  if (!g) return false;
  g.revokedAt = new Date().toISOString();
  return true;
}

export function listSharedProjects(ctx: AuthContext) {
  const grant = getGrant(ctx.connectionId);
  if (!grant || grant.accountId !== ctx.accountId) return [];
  if (!ctx.scopes.includes('projects.read')) return [];
  return grant.projectIds
    .filter((p) => p.allowRead)
    .map((p) => projects.get(p.projectId))
    .filter(Boolean)
    .map((p) => ({
      projectId: p!.projectId,
      name: p!.name,
      revision: p!.revision,
    }));
}

export function getProjectForConnection(ctx: AuthContext, projectId: string) {
  const grant = getGrant(ctx.connectionId);
  if (!grant || grant.accountId !== ctx.accountId) return null;
  const allowed = grant.projectIds.find((p) => p.projectId === projectId && p.allowRead);
  if (!allowed) return null;
  const project = projects.get(projectId);
  if (!project || project.ownerId !== ctx.accountId) return null;
  return project;
}

export { testUsers, projects };