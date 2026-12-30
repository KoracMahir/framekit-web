import { contextBridge } from 'electron';

contextBridge.exposeInMainWorld('framekit', {
  platform: process.platform,
  phase: 1,
});