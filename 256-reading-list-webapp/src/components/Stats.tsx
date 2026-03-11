import { getStats } from '@/app/actions';

export default async function Stats() {
  const stats = await getStats();

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div className="bg-white p-4 rounded-lg shadow text-center" data-testid="stat-total">
        <div className="text-2xl font-bold">{stats.total}</div>
        <div className="text-gray-500 text-sm">Total Items</div>
      </div>
      <div className="bg-white p-4 rounded-lg shadow text-center" data-testid="stat-reading">
        <div className="text-2xl font-bold text-blue-600">{stats.reading}</div>
        <div className="text-gray-500 text-sm">Reading</div>
      </div>
      <div className="bg-white p-4 rounded-lg shadow text-center" data-testid="stat-done">
        <div className="text-2xl font-bold text-green-600">{stats.done}</div>
        <div className="text-gray-500 text-sm">Completed</div>
      </div>
       <div className="bg-white p-4 rounded-lg shadow text-center" data-testid="stat-week">
        <div className="text-2xl font-bold text-purple-600">{stats.completedThisWeek}</div>
        <div className="text-gray-500 text-sm">This Week</div>
      </div>
    </div>
  );
}
