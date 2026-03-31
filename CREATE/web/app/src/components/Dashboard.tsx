import React, { useState, useMemo } from 'react';
import { useStepData } from '../hooks/useStepData';
import { StepLineChart } from './StepLineChart';
import { WeeklyBarChart } from './WeeklyBarChart';
import { ActivityHeatmap } from './ActivityHeatmap';
import { ExportButtons } from './ExportButtons';

export const Dashboard: React.FC = () => {
  const { dailyData, loading, error } = useStepData();
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: '',
    end: '',
  });

  const filteredData = useMemo(() => {
    if (!dailyData.length) return [];
    let data = [...dailyData];
    if (dateRange.start) {
      data = data.filter(d => d.date >= dateRange.start);
    }
    if (dateRange.end) {
      data = data.filter(d => d.date <= dateRange.end);
    }
    return data;
  }, [dailyData, dateRange]);

  const handleWeekSelect = (startDate: string | null) => {
    if (startDate) {
      const end = new Date(startDate);
      end.setDate(end.getDate() + 6);
      setDateRange({
        start: startDate,
        end: end.toISOString().split('T')[0]
      });
    } else {
      setDateRange({ start: '', end: '' });
    }
  };

  const clearFilter = () => setDateRange({ start: '', end: '' });

  if (loading) return <div style={{ padding: '20px' }}>Loading Dashboard...</div>;
  if (error) return <div style={{ padding: '20px', color: 'red' }}>Error: {error}</div>;

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h2>📊 Data Visualization Dashboard</h2>

      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
        <label>
          Start: <input type="date" value={dateRange.start} onChange={e => setDateRange({...dateRange, start: e.target.value})} />
        </label>
        <label>
          End: <input type="date" value={dateRange.end} onChange={e => setDateRange({...dateRange, end: e.target.value})} />
        </label>
        <button onClick={clearFilter} style={{ padding: '5px 10px' }}>Clear Filters</button>
      </div>

      <ExportButtons data={filteredData} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
        <div style={{ background: '#fff', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <StepLineChart data={filteredData} />
        </div>
        <div style={{ background: '#fff', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <WeeklyBarChart data={dailyData} onWeekSelect={handleWeekSelect} />
        </div>
      </div>

      <div style={{ marginTop: '20px', background: '#fff', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <h3>Activity Intensity (Heatmap)</h3>
        <ActivityHeatmap data={dailyData} />
      </div>
    </div>
  );
};
