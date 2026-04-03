import { useState, useCallback } from 'react';
import { SheetData, CellValue, evaluateFormula, getCellId, parseCellId } from '../utils/spreadsheet';

export interface UseSpreadsheetProps {
  initialRows?: number;
  initialCols?: number;
}

export interface SpreadsheetState {
  data: SheetData;
  selectedCell: string | null;
  selectionRange: { start: string; end: string } | null;
  editingCell: string | null;
}

export const useSpreadsheet = ({ initialRows = 20, initialCols = 10 }: UseSpreadsheetProps = {}) => {
  const [data, setData] = useState<SheetData>({});
  const [selectedCell, setSelectedCell] = useState<string | null>('A1');
  const [selectionRange, setSelectionRange] = useState<{ start: string; end: string } | null>(null);
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [filter, setFilter] = useState<{ col: number; query: string } | null>(null);

  const updateCell = useCallback((cellId: string, input: string) => {
    setData((prev) => {
      const newData = { ...prev };

      // Store formula if it starts with =, otherwise just value
      const isFormula = input.startsWith('=');
      const formula = isFormula ? input : '';

      // Calculate value
      // We should pass the *previous* data to evaluate, but also this new cell?
      // Simple dependency resolution: Update this cell first, then re-evaluate ALL cells.
      // Optimally, we build a dependency graph.
      // For now: Just evaluate this cell. If it depends on others, it works.
      // If OTHERS depend on THIS, they need to be re-evaluated.

      // Step 1: Set the cell's raw value/formula
      let value: CellValue = input;
      if (isFormula) {
        value = evaluateFormula(input, prev);
      } else {
        // Try to parse number
        const num = Number(input);
        if (!isNaN(num) && input !== '') {
          value = num;
        }
      }

      newData[cellId] = {
        value,
        formula
      };

      // Step 2: Re-evaluate all OTHER formulas (Naive approach)
      // We do 2 passes to handle simple chains (A->B->C).
      // Ideally, we would build a dependency graph.
      for (let i = 0; i < 2; i++) {
        Object.keys(newData).forEach((key) => {
          if (key === cellId) return;
          const cell = newData[key];
          if (cell.formula) {
             const newVal = evaluateFormula(cell.formula, newData);
             newData[key] = {
               ...cell,
               value: newVal
             };
          }
        });
      }

      return newData;
    });
  }, []);

  const selectCell = useCallback((cellId: string, extend: boolean = false) => {
    if (extend && selectedCell) {
      // Create range
      setSelectionRange({ start: selectedCell, end: cellId });
    } else {
      setSelectedCell(cellId);
      setSelectionRange(null);
    }
    setEditingCell(null);
  }, [selectedCell]);

  const startEditing = useCallback((cellId: string) => {
    setEditingCell(cellId);
    setSelectedCell(cellId);
  }, []);

  return {
    data,
    setData, // Exposed for import
    selectedCell,
    selectionRange,
    editingCell,
    updateCell,
    selectCell,
    startEditing,
    setEditingCell,
    filter,
    setFilter
  };
};
