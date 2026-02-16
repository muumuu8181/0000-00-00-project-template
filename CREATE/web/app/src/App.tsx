import React, { useState, useRef } from 'react';
import Toolbar, { Tool } from './components/Toolbar';
import Whiteboard, { WhiteboardHandle } from './components/Whiteboard';

function App() {
  const [currentTool, setCurrentTool] = useState<Tool>('pencil');
  const whiteboardRef = useRef<WhiteboardHandle>(null);

  const handleExport = () => {
    if (whiteboardRef.current) {
      whiteboardRef.current.exportImage();
    }
  };

  return (
    <div className="app-container">
      <Toolbar
        currentTool={currentTool}
        onToolChange={setCurrentTool}
        onExport={handleExport}
      />
      <Whiteboard
        ref={whiteboardRef}
        currentTool={currentTool}
      />
    </div>
  );
}

export default App;
