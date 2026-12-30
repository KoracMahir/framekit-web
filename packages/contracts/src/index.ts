import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import projectSchema from '../spec/project.schema.json' with { type: 'json' };
import openapi from '../spec/openapi.json' with { type: 'json' };
import mcpTools from '../spec/mcp-tools.json' with { type: 'json' };

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);

export const validateProject = ajv.compile(projectSchema);

export type ProjectDocument = {
  projectId: string;
  name: string;
  revision: number;
  schemaVersion: number;
  rendererVersion: string;
  sets: Array<{
    platform: string;
    locale: string;
    screens: Array<{
      screenId: string;
      title: string;
      subtitle?: string;
      position: number;
      assetId?: string;
      background?: Record<string, unknown>;
    }>;
  }>;
};

export { openapi, mcpTools, projectSchema };