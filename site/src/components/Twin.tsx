import { useEffect, useRef, useState } from 'react';
import type { Twin3D } from '../twin3d';
import TwinDrawing from './TwinDrawing';

/** The 3D twin. It loads after the page, so it never holds up the text. */
export default function Twin({ talking }: { talking: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const model = useRef<Twin3D>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let gone = false;
    import('../twin3d').then(({ createTwin }) => {
      if (gone) return;
      model.current = createTwin(canvas.current!, matchMedia('(prefers-reduced-motion: reduce)').matches);
      setReady(true);
    }).catch(() => { /* no WebGL: the drawing stays */ });
    return () => { gone = true; model.current?.dispose(); };
  }, []);

  useEffect(() => { model.current?.talk(); }, [talking]);

  return (
    <div className="twin-stage">
      {!ready && <TwinDrawing talking={talking} />}
      <canvas ref={canvas} className={ready ? 'ready' : ''} role="img" aria-hidden={!ready}
        aria-label="3D model of Benjamin, smiling and waving, with short black hair and a brown polo shirt. Drag to turn it." />
    </div>
  );
}
