import Dexie, { Table } from 'dexie';

export interface Deck {
  id?: number;
  name: string;
  createdAt: Date;
}

export interface Card {
  id?: number;
  deckId: number;
  front: string;
  back: string;
  nextReview: Date;
  interval: number; // in days
  easeFactor: number;
  repetitions: number;
  createdAt: Date;
}

export class FlashcardDB extends Dexie {
  decks!: Table<Deck>;
  cards!: Table<Card>;

  constructor() {
    super('FlashcardDB');
    this.version(1).stores({
      decks: '++id, name, createdAt',
      cards: '++id, deckId, nextReview, [deckId+nextReview]'
    });
  }
}

export const db = new FlashcardDB();
