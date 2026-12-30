import rivaProject from './riva-project.json' with { type: 'json' };
import freeFifteen from './free-fifteen.json' with { type: 'json' };

export const testUsers = [
  {
    id: 'acc_alice',
    email: 'alice@framekit.test',
    subject: 'alice-sub',
    displayName: 'Alice Test',
  },
  {
    id: 'acc_bob',
    email: 'bob@framekit.test',
    subject: 'bob-sub',
    displayName: 'Bob Test',
  },
] as const;

export const rivaFixture = rivaProject;
export const freeFifteenSurfaces = freeFifteen;

export type TestUser = (typeof testUsers)[number];