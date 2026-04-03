import React from 'react';
import { useSpreadsheet } from './hooks/useSpreadsheet';
import { Grid } from './components/Grid';
import { Toolbar } from './components/Toolbar';
import { ChartComponent } from './components/Chart';

const App: React.FC = () => {
  const {
    data,
    setData,
    selectedCell,
    selectionRange,
    editingCell,
    selectCell,
    startEditing,
    setEditingCell,
    updateCell,
    filter,
    setFilter
  } = useSpreadsheet();

  return (
    <div className="flex flex-col h-full bg-white">
      <Toolbar
        data={data}
        setData={setData}
        selectedCell={selectedCell}
        filter={filter}
        setFilter={setFilter}
      />
      <div className="flex-1 overflow-auto">
        <Grid
          data={data}
          selectedCell={selectedCell}
          selectionRange={selectionRange}
          editingCell={editingCell}
          onSelect={selectCell}
          onStartEdit={startEditing}
          onUpdate={updateCell}
          setEditingCell={setEditingCell}
          filter={filter}
        />
      </div>
      <div className="border-t border-gray-200">
        <ChartComponent
          data={data}
          selectionRange={selectionRange}
        />
      </div>
    </div>
  );
};

export default App;
