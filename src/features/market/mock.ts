import type { Quote } from "./types";

export const mockQuotes: Quote[] = [
  {
    code: "069500",
    name: "KOSPI (KODEX 200)",
    price: 32450,
    change: 120,
    changeRate: 0.37,
    volume: 1234567,
    updatedAt: new Date().toISOString(),
  },
  {
    code: "229200",
    name: "KOSDAQ (KODEX 코스닥150)",
    price: 13890,
    change: -55,
    changeRate: -0.39,
    volume: 765432,
    updatedAt: new Date().toISOString(),
  },
];