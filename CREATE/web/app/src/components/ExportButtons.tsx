import React from 'react';
import { DailyStepData } from '../utils/dataProcessing';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { FileText, Download, FileSpreadsheet } from 'lucide-react';

interface ExportButtonsProps {
  data: DailyStepData[];
}

export const ExportButtons: React.FC<ExportButtonsProps> = ({ data }) => {
  const exportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," +
      "Date,Steps\n" +
      data.map(e => `${e.date},${e.steps}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `step-data-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Steps");
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'});
    saveAs(blob, `step-data-${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("Step Data Report", 14, 15);

    autoTable(doc, {
      head: [['Date', 'Steps']],
      body: data.map(d => [d.date, d.steps]),
      startY: 20,
    });

    doc.save(`step-data-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
      <button onClick={exportCSV} style={btnStyle}><FileText size={16} /> CSV</button>
      <button onClick={exportExcel} style={btnStyle}><FileSpreadsheet size={16} /> Excel</button>
      <button onClick={exportPDF} style={btnStyle}><Download size={16} /> PDF</button>
    </div>
  );
};

const btnStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '5px',
  padding: '8px 12px',
  border: '1px solid #ccc',
  borderRadius: '4px',
  background: '#fff',
  cursor: 'pointer',
  fontSize: '14px'
};
