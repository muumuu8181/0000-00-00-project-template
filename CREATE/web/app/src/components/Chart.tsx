import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { SheetData, parseCellId, getCellId } from '../utils/spreadsheet';

interface ChartComponentProps {
  data: SheetData;
  selectionRange: { start: string; end: string } | null;
}

export const ChartComponent: React.FC<ChartComponentProps> = ({ data, selectionRange }) => {
  if (!selectionRange) {
    return (
      <div className="p-4 text-gray-500 text-center border-t border-gray-200">
        Select a range of data (at least 2 cells) to generate a chart.
      </div>
    );
  }

  // Parse range
  const start = parseCellId(selectionRange.start);
  const end = parseCellId(selectionRange.end);
  if (!start || !end) return null;

  const minR = Math.min(start.row, end.row);
  const maxR = Math.max(start.row, end.row);
  const minC = Math.min(start.col, end.col);
  const maxC = Math.max(start.col, end.col);

  // If single cell, return
  if (minR === maxR && minC === maxC) {
    return (
      <div className="p-4 text-gray-500 text-center border-t border-gray-200">
        Select a range of data (at least 2 cells) to generate a chart.
      </div>
    );
  }

  // Prepare data for Recharts
  // We assume:
  // - Each ROW is a data point.
  // - First Column in selection is X-Axis Label (name).
  // - Subsequent Columns are Data Series (value1, value2...).

  const chartData = [];
  const seriesKeys: string[] = [];

  // Determine series keys (Col headers)
  // For simplicity, we just use "Series 1", "Series 2"... or Column Labels.
  for (let c = minC + 1; c <= maxC; c++) {
    seriesKeys.push(`Series ${c - minC}`);
  }
  // If only 1 column selected, use Row Index as Label and Col as Value.
  if (minC === maxC) {
      // 1 column
      seriesKeys.push('Value');
      for (let r = minR; r <= maxR; r++) {
          const cell = data[getCellId(r, minC)];
          const val = cell ? cell.value : 0;
          chartData.push({
              name: `Row ${r + 1}`,
              Value: typeof val === 'number' ? val : 0
          });
      }
  } else {
      // Multiple columns
      for (let r = minR; r <= maxR; r++) {
          const rowObj: any = {};
          // First col is label
          const labelCell = data[getCellId(r, minC)];
          rowObj.name = labelCell ? String(labelCell.value) : `Row ${r + 1}`;

          // Other cols are values
          for (let c = minC + 1; c <= maxC; c++) {
              const cell = data[getCellId(r, c)];
              const val = cell ? cell.value : 0;
              rowObj[`Series ${c - minC}`] = typeof val === 'number' ? val : Number(val) || 0;
          }
          chartData.push(rowObj);
      }
  }

  const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300'];

  return (
    <div className="h-64 w-full p-4 border-t border-gray-200 bg-white">
      <h3 className="text-lg font-semibold mb-2">Chart Preview</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          {seriesKeys.map((key, index) => (
            <Bar key={key} dataKey={key} fill={colors[index % colors.length]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
