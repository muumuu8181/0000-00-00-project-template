import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Link } from 'react-router-dom';
import { Plus, Trash2, ArrowRight, PlayCircle } from 'lucide-react';

export const DeckList: React.FC = () => {
  const decks = useLiveQuery(() => db.decks.toArray());
  const [newDeckName, setNewDeckName] = useState('');

  const addDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeckName.trim()) return;
    try {
      await db.decks.add({
        name: newDeckName,
        createdAt: new Date()
      });
      setNewDeckName('');
    } catch (error) {
      console.error('Failed to add deck:', error);
    }
  };

  const deleteDeck = async (id: number) => {
    if (window.confirm('このデッキとすべてのカードを削除しますか？')) {
      try {
        await db.transaction('rw', db.decks, db.cards, async () => {
          await db.cards.where('deckId').equals(id).delete();
          await db.decks.delete(id);
        });
      } catch (error) {
        console.error('Failed to delete deck:', error);
      }
    }
  };

  const deckStats = useLiveQuery(async () => {
    const stats: Record<number, number> = {};
    if (!db.cards) return stats;
    const allCards = await db.cards.toArray();
    for (const card of allCards) {
      stats[card.deckId] = (stats[card.deckId] || 0) + 1;
    }
    return stats;
  }, []);

  const dueStats = useLiveQuery(async () => {
    const stats: Record<number, number> = {};
    if (!db.cards) return stats;
    const now = new Date();
    // Use Dexie's where clause for better performance in real app,
    // but toArray().filter is fine for MVP
    const dueCards = await db.cards.where('nextReview').belowOrEqual(now).toArray();
    for (const card of dueCards) {
      stats[card.deckId] = (stats[card.deckId] || 0) + 1;
    }
    return stats;
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">マイデッキ</h2>

      <form onSubmit={addDeck} className="mb-6 flex gap-2">
        <input
          type="text"
          value={newDeckName}
          onChange={(e) => setNewDeckName(e.target.value)}
          placeholder="新しいデッキ名..."
          className="flex-grow p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center gap-1 hover:bg-indigo-700 transition-colors">
          <Plus size={20} /> 作成
        </button>
      </form>

      <div className="grid gap-4">
        {decks?.map(deck => (
          <div key={deck.id} className="bg-white p-4 rounded-lg shadow border border-gray-100 flex justify-between items-center">
            <Link to={`/deck/${deck.id}`} className="flex-grow group">
              <h3 className="text-lg font-semibold text-gray-800 group-hover:text-indigo-600 transition-colors">{deck.name}</h3>
              <div className="text-sm text-gray-500 flex gap-4 mt-1">
                <span>総数: {deckStats?.[deck.id!] || 0}枚</span>
                {dueStats?.[deck.id!] ? (
                  <span className="text-amber-600 font-medium">学習待ち: {dueStats[deck.id!]}枚</span>
                ) : (
                  <span className="text-green-600">完了</span>
                )}
              </div>
            </Link>
            <div className="flex gap-2 items-center">
              <Link
                to={`/study/${deck.id}`}
                className="text-indigo-600 p-2 hover:bg-indigo-50 rounded-full transition-colors"
                title="学習開始"
              >
                <PlayCircle size={24} />
              </Link>
              <button
                onClick={() => deck.id && deleteDeck(deck.id)}
                className="text-gray-400 p-2 hover:bg-red-50 hover:text-red-500 rounded-full transition-colors"
                title="削除"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
        {decks?.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
            <p className="text-gray-500 mb-2">デッキがありません</p>
            <p className="text-sm text-gray-400">新しいデッキを作成して学習を始めましょう</p>
          </div>
        )}
      </div>
    </div>
  );
};
