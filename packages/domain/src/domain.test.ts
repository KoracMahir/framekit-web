import { describe, expect, it } from 'vitest';
import { getStoryboard } from './index.js';
import { rivaFixture } from '@framekit/fixtures';

describe('domain storyboard', () => {
  it('maps Riva ios/en screens', () => {
    const board = getStoryboard(rivaFixture, 'ios', 'en');
    expect(board?.screens).toHaveLength(5);
    expect(board?.screens[0].title).toBe('Find a cove');
  });
});