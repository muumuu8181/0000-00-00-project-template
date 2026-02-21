import React from 'react';
import { createRoot } from 'react-dom/client';
import { TagHierarchyView } from './ui/TagHierarchyView';
import { MockTagService } from './mock/MockTagService';

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  const service = new MockTagService();
  root.render(
    <React.StrictMode>
      <TagHierarchyView service={service} />
    </React.StrictMode>
  );
}
