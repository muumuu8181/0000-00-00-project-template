import React, { useEffect, useRef } from 'react';
import { Engine } from '../core/Engine';

interface ViewportProps {
  onInit?: (engine: Engine) => void;
}

export const Viewport: React.FC<ViewportProps> = ({ onInit }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      let engine: Engine;
      try {
          engine = Engine.initialize(canvasRef.current);
          engine.start();
          if (onInit) onInit(engine);
      } catch (e) {
          // Already initialized?
          engine = Engine.getInstance();
          engine.start();
      }

      return () => {
        engine.stop();
      };
    }
  }, []);

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block', outline: 'none' }} tabIndex={0} />;
};
