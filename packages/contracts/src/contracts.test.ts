import { describe, expect, it } from 'vitest';
import { validateProject, openapi, mcpTools } from './index.js';
import { rivaFixture as riva } from '@framekit/fixtures';

describe('contracts', () => {
  it('validates Riva fixture against project schema', () => {
    expect(validateProject(riva)).toBe(true);
  });

  it('documents four MCP tools', () => {
    expect(mcpTools.tools).toHaveLength(4);
  });

  it('lists health routes without bearer security', () => {
    const health = openapi.paths['/health/live']?.get;
    expect(health?.security).toEqual([]);
  });
});