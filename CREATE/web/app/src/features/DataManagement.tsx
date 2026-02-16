import React, { useRef } from 'react';
import { db } from '../db';
import { Download, Upload, Trash2 } from 'lucide-react';

export const DataManagement: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportData = async () => {
    const decks = await db.decks.toArray();
    const cards = await db.cards.toArray();
    const data = { decks, cards, exportedAt: new Date() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flashcard-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!window.confirm('現在のデータはすべて削除され、インポートしたデータで上書きされます。よろしいですか？')) {
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = event.target?.result as string;
        const data = JSON.parse(json);

        if (!data.decks || !data.cards) {
          alert('無効なデータ形式です');
          return;
        }

        await db.transaction('rw', db.decks, db.cards, async () => {
          await db.decks.clear();
          await db.cards.clear();

          const decks = data.decks.map((d: any) => ({
             ...d,
             createdAt: new Date(d.createdAt)
          }));

          const cards = data.cards.map((c: any) => ({
             ...c,
             createdAt: new Date(c.createdAt),
             nextReview: new Date(c.nextReview)
          }));

          await db.decks.bulkAdd(decks);
          await db.cards.bulkAdd(cards);
        });

        alert('インポートが完了しました');
        window.location.reload();
      } catch (error) {
        console.error(error);
        alert('インポートに失敗しました');
      }
    };
    reader.readAsText(file);
  };

  const clearAllData = async () => {
    if (window.confirm('すべてのデータを完全に削除しますか？この操作は取り消せません。')) {
      await db.transaction('rw', db.decks, db.cards, async () => {
        await db.decks.clear();
        await db.cards.clear();
      });
      alert('すべてのデータを削除しました');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">データ管理</h2>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start gap-4">
        <div className="bg-indigo-50 p-3 rounded-lg text-indigo-600">
          <Download size={24} />
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-2 text-gray-800">バックアップ (エクスポート)</h3>
          <p className="text-gray-600 mb-4 text-sm">現在のすべてのデッキとカードデータをJSONファイルとしてダウンロードします。</p>
          <button
            onClick={exportData}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 font-medium"
          >
            <Download size={18} />
            データをエクスポート
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-start gap-4">
        <div className="bg-orange-50 p-3 rounded-lg text-orange-600">
          <Upload size={24} />
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-2 text-gray-800">復元 (インポート)</h3>
          <p className="text-gray-600 mb-4 text-sm">バックアップファイルからデータを復元します。<br/><strong className="text-red-500">注意: 現在のデータはすべて消去されます。</strong></p>
          <input
            type="file"
            accept=".json"
            ref={fileInputRef}
            onChange={importData}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 font-medium"
          >
            <Upload size={18} />
            ファイルを選択してインポート
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-red-100 flex items-start gap-4">
        <div className="bg-red-50 p-3 rounded-lg text-red-600">
          <Trash2 size={24} />
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-2 text-gray-800">データ消去</h3>
          <p className="text-gray-600 mb-4 text-sm">すべてのデッキとカードを完全に削除します。</p>
          <button
            onClick={clearAllData}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 font-medium"
          >
            <Trash2 size={18} />
            すべてのデータを削除
          </button>
        </div>
      </div>
    </div>
  );
};
