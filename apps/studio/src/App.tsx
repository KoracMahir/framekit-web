import { useEffect, useRef } from 'react';
import { rivaFixture } from '@framekit/fixtures';
import { renderPilotScreen, RENDERER_VERSION } from '@framekit/renderer';

function ScreenCard({ screenId, title, position }: { screenId: string; title: string; position: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const screen = rivaFixture.sets[0].screens.find((s) => s.screenId === screenId);
    if (!screen) return;
    renderPilotScreen(canvas, screen, { slot: position - 1, previewMax: 420 });
  }, [screenId, position]);
  return (
    <figure>
      <canvas ref={ref} aria-label={title} />
      <figcaption>
        {position}. {title}
      </figcaption>
    </figure>
  );
}

export function App() {
  const screens = rivaFixture.sets[0].screens;
  return (
    <>
      <header>
        <h1>
          {rivaFixture.name} · pilot renderer ({RENDERER_VERSION})
        </h1>
        <p>
          Same Canvas pipeline as desktop · {screens.length} screens · Phase 1 prototype (v19 editor remains at /studio/)
        </p>
      </header>
      <div className="grid">
        {screens.map((s) => (
          <ScreenCard key={s.screenId} screenId={s.screenId} title={s.title} position={s.position} />
        ))}
      </div>
    </>
  );
}