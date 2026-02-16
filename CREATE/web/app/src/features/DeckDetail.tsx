import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { ArrowLeft, Plus, Trash2, PlayCircle } from 'lucide-react';

export const DeckDetail: React.FC = () => {
  const { deckId } = useParams<{ deckId: string }>();
  const id = parseInt(deckId || '0');

  const deck = useLiveQuery(() => db.decks.get(id), [id]);
  const cards = useLiveQuery(() => db.cards.where('deckId').equals(id).toArray(), [id]);

  const [front, setFront] = useState('');
  const [back, setBack] = useState('');

  const addCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;

    try {
      await db.cards.add({
        deckId: id,
        front,
        back,
        nextReview: new Date(),
        interval: 0,
        easeFactor: 2.5,
        repetitions: 0,
        createdAt: new Date()
      });
      setFront('');
      setBack('');
    } catch (error) {
      console.error('Failed to add card:', error);
    }
  };

  const deleteCard = async (cardId: number) => {
    if (window.confirm('このカードを削除しますか？')) {
      try {
        await db.cards.delete(cardId);
      } catch (error) {
        console.error('Failed to delete card:', error);
      }
    }
  };

  if (!deck) return <div className="p-8 text-center">読み込み中...</div>;

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link to="/" className="text-gray-500 hover:text-gray-700 transition-colors p-2 rounded-full hover:bg-gray-100">
          <ArrowLeft size={24} />
        </Link>
        <h2 className="text-2xl font-bold flex-grow text-gray-800">{deck.name}</h2>
        <Link
          to={`/study/${id}`}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <PlayCircle size={20} /> 学習開始
        </Link>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
        <h3 className="text-lg font-semibold mb-4 text-gray-700 flex items-center gap-2">
          <Plus size={20} className="text-indigo-500" />
          新規カード追加
        </h3>
        <form onSubmit={addCard} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">表面 (問題)</label>
            <textarea
              value={front}
              onChange={(e) => setFront(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none resize-y min-h-[80px]"
              placeholder="質問を入力..."
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">裏面 (答え)</label>
            <textarea
              value={back}
              onChange={(e) => setBack(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none resize-y min-h-[80px]"
              placeholder="答えを入力..."
              required
            />
          </div>
          <div className="flex justify-end">
            <button type="submit" className="bg-gray-900 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-black transition-colors shadow-sm font-medium">
              追加
            </button>
          </div>
        </form>
      </div>

      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-gray-800">カード一覧</h3>
        <span className="text-sm font-medium bg-gray-100 px-3 py-1 rounded-full text-gray-600">{cards?.length || 0}枚</span>
      </div>

      <div className="space-y-3">
        {cards?.map(card => (
          <div key={card.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex justify-between items-start group hover:shadow-md transition-all duration-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow mr-4">
              <div className="bg-gray-50 p-3 rounded-lg">
                <span className="text-xs font-bold text-gray-400 block mb-1">表面</span>
                <div className="text-gray-900 font-medium whitespace-pre-wrap">{card.front}</div>
              </div>
              <div className="bg-indigo-50 p-3 rounded-lg">
                <span className="text-xs font-bold text-indigo-300 block mb-1">裏面</span>
                <div className="text-gray-800 whitespace-pre-wrap">{card.back}</div>
              </div>
            </div>
            <button
              onClick={() => card.id && deleteCard(card.id)}
              className="text-gray-300 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50"
              title="削除"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
        {cards?.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
            <p className="text-gray-500">カードがまだありません</p>
          </div>
        )}
      </div>
    </div>
  );
};
