export type Quote = {
  code: string;
  name: string;
  price: number;
  change: number;
  changeRate: number; // %
  volume: number;
  updatedAt: string; // ISO
};