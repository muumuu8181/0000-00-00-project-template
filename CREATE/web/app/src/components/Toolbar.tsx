import React, { useRef } from 'react';
import { Download, Upload, ArrowDownAZ, ArrowUpZA, Filter, X } from 'lucide-react';
import { SheetData, getCellId, parseCellId, colIndexToLabel } from '../utils/spreadsheet';
import * as XLSX from 'xlsx';

interface ToolbarProps {
  data: SheetData;
  setData: React.Dispatch<React.SetStateAction<SheetData>>;
  selectedCell: string | null;
  filter: { col: number; query: string } | null;
  setFilter: (filter: { col: number; query: string } | null) => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ data, setData, selectedCell, filter, setFilter }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    // Convert data to 2D array
    // Determine max row/col
    let maxRow = 0;
    let maxCol = 0;
    Object.keys(data).forEach(key => {
      const coord = parseCellId(key);
      if (coord) {
        maxRow = Math.max(maxRow, coord.row);
        maxCol = Math.max(maxCol, coord.col);
      }
    });

    const wsData = [];
    for (let r = 0; r <= maxRow; r++) {
      const row = [];
      for (let c = 0; c <= maxCol; c++) {
        const cell = data[getCellId(r, c)];
        row.push(cell ? (cell.value ?? '') : '');
      }
      wsData.push(row);
    }

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    XLSX.writeFile(wb, 'spreadsheet.xlsx');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const wsData = XLSX.utils.sheet_to_json(ws, { header: 1 }) as any[][];

      const newData: SheetData = {};
      wsData.forEach((row, r) => {
        row.forEach((val, c) => {
          if (val !== null && val !== undefined) {
            newData[getCellId(r, c)] = {
              value: val,
              formula: '' // Lost formulas on simple import unless we parse 'f' property if available?
              // XLSX js reads formulas if cell.f exists.
            };
          }
        });
      });

      // Attempt to preserve formulas if possible (requires read options)
      // For now simple value import.
      setData(newData);
    };
    reader.readAsBinaryString(file);
    // Reset input
    e.target.value = '';
  };

  const handleSort = (direction: 'asc' | 'desc') => {
    if (!selectedCell) return;
    const coord = parseCellId(selectedCell);
    if (!coord) return;
    const colIdx = coord.col;

    // We need to sort ALL rows based on this column.
    // 1. Extract all rows into objects
    // 2. Sort objects
    // 3. Rebuild SheetData

    let maxRow = 0;
    let maxCol = 0;
    Object.keys(data).forEach(key => {
      const c = parseCellId(key);
      if (c) {
        maxRow = Math.max(maxRow, c.row);
        maxCol = Math.max(maxCol, c.col);
      }
    });

    const rows = [];
    for (let r = 0; r <= maxRow; r++) {
      const rowData: Record<number, any> = {};
      for (let c = 0; c <= maxCol; c++) {
        const cell = data[getCellId(r, c)];
        if (cell) rowData[c] = cell;
      }
      rows.push(rowData);
    }

    rows.sort((a, b) => {
      const valA = a[colIdx]?.value;
      const valB = b[colIdx]?.value;

      if (valA === valB) return 0;
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;

      if (valA < valB) return direction === 'asc' ? -1 : 1;
      return direction === 'asc' ? 1 : -1;
    });

    const newData: SheetData = {};
    rows.forEach((row, r) => {
      Object.keys(row).forEach((cStr) => {
        const c = parseInt(cStr);
        newData[getCellId(r, c)] = row[c];
      });
    });

    setData(newData);
  };

  return (
    <div className="flex items-center gap-2 p-2 bg-gray-100 border-b border-gray-300">
      <div className="flex gap-1">
        <button onClick={handleExport} className="p-1 hover:bg-gray-200 rounded" title="Export XLSX">
          <Download size={18} />
        </button>
        <label className="p-1 hover:bg-gray-200 rounded cursor-pointer" title="Import XLSX">
          <Upload size={18} />
          <input
            type="file"
            accept=".xlsx, .xls, .csv"
            className="hidden"
            ref={fileInputRef}
            onChange={handleImport}
          />
        </label>
      </div>
      <div className="h-4 w-px bg-gray-400 mx-1"></div>
      <div className="flex gap-1">
        <button onClick={() => handleSort('asc')} className="p-1 hover:bg-gray-200 rounded" title="Sort Ascending" disabled={!selectedCell}>
          <ArrowDownAZ size={18} />
        </button>
        <button onClick={() => handleSort('desc')} className="p-1 hover:bg-gray-200 rounded" title="Sort Descending" disabled={!selectedCell}>
          <ArrowUpZA size={18} />
        </button>
      </div>
      <div className="h-4 w-px bg-gray-400 mx-1"></div>
      <div className="flex gap-1 items-center">
        {filter ? (
          <div className="flex items-center gap-1 text-sm bg-blue-100 px-2 py-1 rounded">
             <span>Filter Col {colIndexToLabel(filter.col)}: "{filter.query}"</span>
             <button onClick={() => setFilter(null)} className="p-0.5 hover:bg-blue-200 rounded">
               <X size={14} />
             </button>
          </div>
        ) : (
          <div className="flex gap-1 items-center">
             <button
               className="p-1 hover:bg-gray-200 rounded disabled:opacity-50"
               title="Filter by value"
               disabled={!selectedCell}
               onClick={() => {
                 const coord = parseCellId(selectedCell!);
                 if (coord) {
                   const query = prompt('Enter filter value:');
                   if (query) {
                     setFilter({ col: coord.col, query });
                   }
                 }
               }}
             >
               <Filter size={18} />
             </button>
          </div>
        )}
      </div>
      <div className="ml-auto text-sm text-gray-500">
        {selectedCell ? `Selected: ${selectedCell}` : 'Select a cell'}
      </div>
    </div>
  );
};
