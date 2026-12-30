import { getStoryboard } from '@framekit/domain';
import { getProjectForConnection, listSharedProjects, type AuthContext } from './store.js';

export function handleListProjects(ctx: AuthContext, cursor?: string) {
  const all = listSharedProjects(ctx);
  const offset = cursor ? Number.parseInt(Buffer.from(cursor, 'base64url').toString('utf8'), 10) : 0;
  const page = all.slice(offset, offset + 20);
  const next = offset + 20 < all.length ? Buffer.from(String(offset + 20), 'utf8').toString('base64url') : undefined;
  return {
    projects: page,
    ...(next ? { nextCursor: next } : {}),
  };
}

export function handleGetStoryboard(
  ctx: AuthContext,
  args: { projectId: string; platform: string; locale: string },
) {
  const project = getProjectForConnection(ctx, args.projectId);
  if (!project) {
    const err = new Error('RESOURCE_NOT_FOUND') as Error & { code?: string };
    err.code = 'RESOURCE_NOT_FOUND';
    throw err;
  }
  const board = getStoryboard(project, args.platform, args.locale);
  if (!board) {
    const err = new Error('RESOURCE_NOT_FOUND') as Error & { code?: string };
    err.code = 'RESOURCE_NOT_FOUND';
    throw err;
  }
  return board;
}