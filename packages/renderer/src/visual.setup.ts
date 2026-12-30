import { createCanvas } from 'canvas';

Object.defineProperty(globalThis, 'HTMLCanvasElement', {
  value: createCanvas(1, 1).constructor,
});

const origCreateElement = document.createElement.bind(document);
document.createElement = ((tag: string, options?: ElementCreationOptions) => {
  if (tag === 'canvas') {
    const node = createCanvas(1, 1) as unknown as HTMLCanvasElement;
    return node;
  }
  return origCreateElement(tag, options);
}) as typeof document.createElement;