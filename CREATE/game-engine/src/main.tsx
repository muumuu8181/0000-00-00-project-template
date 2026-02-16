import React from 'react';
import { createRoot } from 'react-dom/client';
import { Editor } from './editor/Editor';
import { setupDemoScene } from './demo/DemoScene';

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<Editor onInit={setupDemoScene} />);
}
