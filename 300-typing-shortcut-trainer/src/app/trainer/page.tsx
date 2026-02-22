"use client";
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { getSetById } from '@/lib/storage';
import { ShortcutSet } from '@/lib/types';
import { Flashcard } from '@/components/Flashcard';
import { Quiz } from '@/components/Quiz';
import { Button } from '@/components/ui/Button';
import { ArrowLeft } from 'lucide-react';

function TrainerContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const mode = searchParams.get('mode') as 'flashcards' | 'quiz' | null;
  const setId = searchParams.get('setId');

  const [set, setSet] = useState<ShortcutSet | null>(null);
  const [loading, setLoading] = useState(true);
  const [cardIndex, setCardIndex] = useState(0);

  useEffect(() => {
    if (setId) {
      // Need to wait for mount to access localStorage
      const found = getSetById(setId);
      setSet(found || null);
    }
    setLoading(false);
  }, [setId]);

  if (loading) return <div className="text-center mt-20">Loading...</div>;
  if (!set) return <div className="text-center mt-20 text-red-500">Set not found or ID invalid.</div>;

  const handleBack = () => router.push('/');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-4 mb-8">
        <Button variant="ghost" onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
        </Button>
        <h1 className="text-2xl font-bold capitalize">{set.name} - <span className="text-primary">{mode}</span></h1>
      </div>

      {mode === 'flashcards' && (
        <Flashcard
            shortcut={set.shortcuts[cardIndex]}
            onNext={cardIndex < set.shortcuts.length - 1 ? () => setCardIndex(cardIndex + 1) : undefined}
            onPrev={cardIndex > 0 ? () => setCardIndex(cardIndex - 1) : undefined}
            currentIndex={cardIndex}
            total={set.shortcuts.length}
        />
      )}

      {mode === 'quiz' && (
        <Quiz set={set} onExit={handleBack} />
      )}
    </div>
  );
}

export default function TrainerPage() {
    return (
        <Suspense fallback={<div>Loading trainer...</div>}>
            <TrainerContent />
        </Suspense>
    )
}
