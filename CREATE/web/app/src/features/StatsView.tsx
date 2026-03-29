import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export const StatsView: React.FC = () => {
  const stats = useLiveQuery(async () => {
    const decksCount = await db.decks.count();
    const cardsCount = await db.cards.count();
    const now = new Date();
    // Use filters for counts.
    // Optimization: Dexie count is fast, but JS filter + count is slower.
    // For small data it's fine.
    const allCards = await db.cards.toArray();

    const dueCount = allCards.filter(c => c.nextReview <= now).length;
    const newCount = allCards.filter(c => c.interval === 0).length;
    const learningCount = allCards.filter(c => c.interval > 0 && c.interval < 21).length;
    const matureCount = allCards.filter(c => c.interval >= 21).length;

    return { decksCount, cardsCount, dueCount, newCount, learningCount, matureCount };
  }, []);

  if (!stats) return <div className="p-8 text-center">読み込み中...</div>;

  const data = [
    { name: '未学習', value: stats.newCount, color: '#9CA3AF' }, // Gray
    { name: '学習中', value: stats.learningCount, color: '#FBBF24' }, // Yellow
    { name: '習得済', value: stats.matureCount, color: '#10B981' }, // Green
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">学習統計</h2>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="text-gray-500 text-xs font-bold uppercase tracking-wider">総デッキ数</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">{stats.decksCount}</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="text-gray-500 text-xs font-bold uppercase tracking-wider">総カード数</div>
          <div className="text-3xl font-bold text-gray-900 mt-2">{stats.cardsCount}</div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 col-span-2 flex flex-col justify-between relative overflow-hidden">
          <div className="text-gray-500 text-xs font-bold uppercase tracking-wider z-10">本日の学習待ち</div>
          <div className="text-4xl font-bold text-indigo-600 mt-2 z-10">{stats.dueCount} <span className="text-lg text-gray-400 font-normal">枚</span></div>
          <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-4 translate-y-4">
            <svg width="120" height="120" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold mb-6 text-gray-800">カード熟練度分布</h3>
        <div className="h-64 w-full">
          {stats.cardsCount > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          ) : (
             <div className="flex items-center justify-center h-full text-gray-400">データがありません</div>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2 mt-4 text-center text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
           <div>未学習<br/>(新規)</div>
           <div>学習中<br/>(&lt; 21日)</div>
           <div>習得済<br/>(&ge; 21日)</div>
        </div>
      </div>
    </div>
  );
};
