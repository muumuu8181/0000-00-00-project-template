import React, { useState, useEffect, useRef } from 'react';
import { SheetData, getCellId, colIndexToLabel, parseCellId, CellValue } from '../utils/spreadsheet';
import '../styles/spreadsheet.css';
import { clsx } from 'clsx';

interface GridProps {
  rows?: number;
  cols?: number;
  data: SheetData;
  selectedCell: string | null;
  selectionRange: { start: string; end: string } | null;
  editingCell: string | null;
  onSelect: (cellId: string, extend?: boolean) => void;
  onStartEdit: (cellId: string) => void;
  onUpdate: (cellId: string, value: string) => void;
  setEditingCell: (cellId: string | null) => void; // To close editing
  filter: { col: number; query: string } | null;
}

export const Grid: React.FC<GridProps> = ({
  rows = 20,
  cols = 10,
  data,
  selectedCell,
  selectionRange,
  editingCell,
  onSelect,
  onStartEdit,
  onUpdate,
  setEditingCell,
  filter
}) => {
  const tableRef = useRef<HTMLTableElement>(null);

  // Helper to check if cell is in range
  const isInRange = (r: number, c: number) => {
    if (!selectionRange) return false;
    const start = parseCellId(selectionRange.start);
    const end = parseCellId(selectionRange.end);
    if (!start || !end) return false;

    const minR = Math.min(start.row, end.row);
    const maxR = Math.max(start.row, end.row);
    const minC = Math.min(start.col, end.col);
    const maxC = Math.max(start.col, end.col);

    return r >= minR && r <= maxR && c >= minC && c <= maxC;
  };

  const renderCell = (r: number, c: number) => {
    const cellId = getCellId(r, c);
    const cellData = data[cellId];
    const isSelected = selectedCell === cellId;
    const isEditing = editingCell === cellId;
    const inRange = isInRange(r, c);

    const valueDisplay = cellData ? (cellData.value !== null ? String(cellData.value) : '') : '';
    // If editing, show formula if exists, else value
    const editValue = cellData ? (cellData.formula || (cellData.value !== null ? String(cellData.value) : '')) : '';

    if (isEditing) {
      return (
        <td key={cellId} className="selected editing">
          <input
            autoFocus
            className="cell-input"
            defaultValue={editValue}
            onBlur={(e) => {
              onUpdate(cellId, e.target.value);
              setEditingCell(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.currentTarget.blur();
              }
            }}
            onClick={(e) => e.stopPropagation()}
          />
        </td>
      );
    }

    return (
      <td
        key={cellId}
        className={clsx({
          selected: isSelected,
          'in-range': inRange && !isSelected
        })}
        onClick={(e) => onSelect(cellId, e.shiftKey)}
        onDoubleClick={() => onStartEdit(cellId)}
      >
        <div className="cell-content">
          {valueDisplay}
        </div>
      </td>
    );
  };

  const renderHeader = () => {
    const headers = [];
    headers.push(<th key="corner" style={{ width: 40 }}></th>); // Corner
    for (let c = 0; c < cols; c++) {
      headers.push(<th key={c}>{colIndexToLabel(c)}</th>);
    }
    return <tr>{headers}</tr>;
  };

  const renderRows = () => {
    const rowElements = [];
    for (let r = 0; r < rows; r++) {
      // Check filter
      if (filter) {
        const cellId = getCellId(r, filter.col);
        const cell = data[cellId];
        const val = cell ? (cell.value !== null ? String(cell.value) : '') : '';
        if (!val.toLowerCase().includes(filter.query.toLowerCase())) {
          continue; // Skip this row
        }
      }

      const cells = [];
      cells.push(<th key={`row-header-${r}`}>{r + 1}</th>); // Row header
      for (let c = 0; c < cols; c++) {
        cells.push(renderCell(r, c));
      }
      rowElements.push(<tr key={r}>{cells}</tr>);
    }
    return rowElements;
  };

  return (
    <div className="spreadsheet-container">
      <table className="spreadsheet-grid" ref={tableRef}>
        <thead>{renderHeader()}</thead>
        <tbody>{renderRows()}</tbody>
      </table>
    </div>
  );
};
