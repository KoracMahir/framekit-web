import type { ProjectDocument } from '@framekit/contracts';

export function getStoryboard(project: ProjectDocument, platform: string, locale: string) {
  const set = project.sets.find((s) => s.platform === platform && s.locale === locale);
  if (!set) return null;
  return {
    projectId: project.projectId,
    platform,
    locale,
    revision: project.revision,
    screens: set.screens.map((s) => ({
      screenId: s.screenId,
      title: s.title,
      subtitle: s.subtitle,
      position: s.position,
    })),
  };
}

export function assertRevision(project: ProjectDocument, baseRevision: number) {
  if (project.revision !== baseRevision) {
    const err = new Error('REVISION_CONFLICT') as Error & { code?: string };
    err.code = 'REVISION_CONFLICT';
    throw err;
  }
}