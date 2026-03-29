import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db, Card } from '../db';
import { calculateNextReview } from '../utils/sm2';
import { ArrowLeft, CheckCircle } from 'lucide-react';

export const StudySession: React.FC = () => {
  const { deckId } = useParams<{ deckId: string }>();
  const id = parseInt(deckId || '0');

  const [cards, setCards] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showBack, setShowBack] = useState(false);
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const fetchCards = async () => {
      const now = new Date();
      // Fetch cards due for review
      const dueCards = await db.cards
        .where('deckId')
        .equals(id)
        .filter(card => card.nextReview <= now)
        .toArray();

      setCards(dueCards);
      setLoading(false);
    };
    fetchCards();
  }, [id]);

  const handleRate = async (quality: number) => {
    const card = cards[currentIndex];
    const result = calculateNextReview(
      quality,
      card.repetitions,
      card.easeFactor,
      card.interval
    );

    // Update DB
    if (card.id) {
      await db.cards.update(card.id, {
        nextReview: result.nextReview,
        interval: result.interval,
        easeFactor: result.easeFactor,
        repetitions: result.repetitions
      });
    }

    // Move to next
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setShowBack(false);
    } else {
      setCompleted(true);
    }
  };

  if (loading) return <div className="p-8 text-center">読み込み中...</div>;

  if (cards.length === 0) {
    return (
      <div className="text-center py-12 max-w-md mx-auto">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
          <h2 className="text-2xl font-bold mb-4 text-gray-800">学習完了！</h2>
          <p className="text-gray-600 mb-8">このデッキに今日学習すべきカードはありません。</p>
          <Link to={`/deck/${id}`} className="inline-block w-full bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-bold">
            デッキに戻る
          </Link>
        </div>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="text-center py-12 max-w-md mx-auto">
        <div className="bg-white p-8 rounded-xl shadow-lg border border-green-100">
          <CheckCircle size={64} className="mx-auto text-green-500 mb-4 animate-bounce" />
          <h2 className="text-2xl font-bold mb-4 text-gray-800">セッション完了！</h2>
          <p className="text-gray-600 mb-8">{cards.length}枚のカードを学習しました。お疲れ様でした！</p>
          <Link to={`/deck/${id}`} className="inline-block w-full bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-bold">
            デッキに戻る
          </Link>
        </div>
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  return (
    <div className="max-w-xl mx-auto pb-24">
      <div className="flex justify-between items-center mb-6">
        <Link to={`/deck/${id}`} className="text-gray-500 hover:text-gray-700 transition-colors p-2 rounded-full hover:bg-gray-100">
          <ArrowLeft size={24} />
        </Link>
        <div className="text-sm font-medium bg-gray-200 px-3 py-1 rounded-full text-gray-700">
          残り: {cards.length - currentIndex} 枚
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden min-h-[400px] flex flex-col relative">
        <div className="p-8 flex-grow flex items-center justify-center text-center">
          <div>
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Question</div>
            <div className="text-2xl font-medium text-gray-900 leading-relaxed whitespace-pre-wrap">{currentCard.front}</div>
          </div>
        </div>

        {showBack && (
          <div className="p-8 bg-indigo-50 border-t border-indigo-100 flex-grow flex items-center justify-center text-center animate-in slide-in-from-bottom-8 fade-in duration-300">
            <div>
              <div className="text-xs font-bold text-indigo-300 uppercase tracking-wider mb-4">Answer</div>
              <div className="text-2xl font-medium text-indigo-900 leading-relaxed whitespace-pre-wrap">{currentCard.back}</div>
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-20 left-0 right-0 p-4 max-w-xl mx-auto w-full">
        {!showBack ? (
          <button
            onClick={() => setShowBack(true)}
            className="w-full bg-indigo-600 text-white py-4 rounded-xl text-lg font-bold hover:bg-indigo-700 transition-all shadow-lg hover:shadow-xl active:scale-95"
          >
            答えを表示
          </button>
        ) : (
          <div className="grid grid-cols-4 gap-3">
            <button onClick={() => handleRate(0)} className="bg-white border-2 border-red-100 text-red-600 py-3 rounded-xl font-bold hover:bg-red-50 hover:border-red-200 transition-all shadow-sm active:scale-95 flex flex-col items-center">
              <span>やり直し</span>
              <span className="text-[10px] opacity-70 font-normal">Reset</span>
            </button>
            <button onClick={() => handleRate(3)} className="bg-white border-2 border-yellow-100 text-yellow-600 py-3 rounded-xl font-bold hover:bg-yellow-50 hover:border-yellow-200 transition-all shadow-sm active:scale-95 flex flex-col items-center">
              <span>難しい</span>
              <span className="text-[10px] opacity-70 font-normal">Hard</span>
            </button>
            <button onClick={() => handleRate(4)} className="bg-white border-2 border-blue-100 text-blue-600 py-3 rounded-xl font-bold hover:bg-blue-50 hover:border-blue-200 transition-all shadow-sm active:scale-95 flex flex-col items-center">
              <span>普通</span>
              <span className="text-[10px] opacity-70 font-normal">Good</span>
            </button>
            <button onClick={() => handleRate(5)} className="bg-white border-2 border-green-100 text-green-600 py-3 rounded-xl font-bold hover:bg-green-50 hover:border-green-200 transition-all shadow-sm active:scale-95 flex flex-col items-center">
              <span>簡単</span>
              <span className="text-[10px] opacity-70 font-normal">Easy</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
