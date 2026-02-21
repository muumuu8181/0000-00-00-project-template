export interface PricePoint {
  price: number;
  timestamp: number;
  currency: string;
}

export interface Product {
  id: string; // URL hash or similar
  url: string;
  title: string;
  imageUrl?: string;
  currentPrice: number;
  currency: string;
  history: PricePoint[];
  threshold?: number; // Price drop alert threshold
  lastChecked: number;
}

export type MessagePayload =
  | { type: 'GET_PRODUCT', url: string }
  | { type: 'ADD_PRODUCT', product: Product }
  | { type: 'UPDATE_PRICE', id: string, price: number, currency: string }
  | { type: 'REMOVE_PRODUCT', id: string };
