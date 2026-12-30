/** Phase 1 placeholder interfaces; IndexedDB/SQLite adapters ship in later phases. */
export interface ProjectStore {
  load(projectId: string): Promise<unknown | null>;
  save(project: unknown): Promise<void>;
}

export const memoryStore: ProjectStore = {
  async load() {
    return null;
  },
  async save() {},
};