export type BackgroundKind =
  | 'Tracks'
  | 'Pools'
  | 'Groove'
  | 'Tides'
  | 'Atlas'
  | 'Bloom'
  | 'Veil'
  | 'Prism'
  | 'Pleats'
  | 'Strata'
  | 'Grid'
  | 'Eclipse'
  | 'Solid'
  | 'Mesh';

export interface SchemaBackground {
  kind: BackgroundKind | string;
  seed: number;
  colors: [string, string, string];
  scale?: number;
  angle?: number;
  grain?: number;
  power?: number;
}

export interface PilotScreen {
  screenId: string;
  title: string;
  position: number;
  background: SchemaBackground;
}

export interface PilotRenderOptions {
  deviceIndex?: number;
  previewMax?: number;
  layoutBottom?: boolean;
  slot?: number;
}