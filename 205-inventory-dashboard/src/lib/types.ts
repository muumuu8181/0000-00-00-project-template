export interface Product {
  id: number;
  name: string;
  sku: string;
  quantity: number;
  price: number;
  lowStockThreshold: number;
}

export interface Transaction {
  id: number;
  productId: number;
  type: 'IN' | 'OUT' | 'ADJUST';
  quantity: number;
  date: string;
}
