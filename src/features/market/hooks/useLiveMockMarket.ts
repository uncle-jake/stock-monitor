import { useEffect, useMemo, useRef, useState } from "react";
import type { Time } from "lightweight-charts";
import type { Quote } from "../types";
import type { PricePoint } from "../components/PriceChart";

type MarketKey = "KOSPI" | "KOSDAQ";

// 숫자 범위 랜덤
function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

// 작은 랜덤 워크(주식앱처럼 흔들림)
function nextPrice(prev: number, volatility: number) {
  const pct = rand(-volatility, volatility); // 예: ±0.12%
  return Math.max(1, prev * (1 + pct / 100));
}

export function useLiveMockMarket(market: MarketKey) {
  const base = market === "KOSPI" ? 32450 : 13890;

  // 기준가(전일 종가 느낌)
  const prevCloseRef = useRef<number>(base);

  // 초기 시리즈 생성(최근 90개 포인트, 5초 간격)
  const initialSeries = useMemo<PricePoint[]>(() => {
    const points: PricePoint[] = [];
    const now = Math.floor(Date.now() / 1000);
    let v = base;

    // 90포인트 * 5초 = 7.5분치 (빠르게 “움직이는 느낌”)
    for (let i = 90; i > 0; i--) {
      const t = (now - i * 5) as unknown as Time;
      v = nextPrice(v, market === "KOSPI" ? 0.08 : 0.12);
      points.push({ time: t, value: Math.round(v) });
    }

    prevCloseRef.current = points[0]?.value ?? base;
    return points;
  }, [base, market]);

  const [quote, setQuote] = useState<Quote>(() => {
    const last = initialSeries.at(-1)?.value ?? base;
    const prevClose = prevCloseRef.current;
    const change = last - prevClose;
    const changeRate = prevClose ? Math.round((change / prevClose) * 10000) / 100 : 0;

    return {
      code: market === "KOSPI" ? "069500" : "229200",
      name: market === "KOSPI" ? "KOSPI (KODEX 200)" : "KOSDAQ (KODEX 코스닥150)",
      price: last,
      change,
      changeRate,
      volume: Math.floor(rand(200_000, 8_000_000)),
      updatedAt: new Date().toISOString(),
    };
  });

  const [livePoint, setLivePoint] = useState<PricePoint | undefined>(undefined);

  // 실시간 틱: 1초마다 “현재가/차트” 업데이트
  useEffect(() => {
    let price = initialSeries.at(-1)?.value ?? base;

    const timer = setInterval(() => {
      const now = Math.floor(Date.now() / 1000) as unknown as Time;

      // 1초 틱(더 주식앱 같음)
      price = nextPrice(price, market === "KOSPI" ? 0.06 : 0.10);
      const value = Math.round(price);

      setLivePoint({ time: now, value });

      const prevClose = prevCloseRef.current;
      const change = value - prevClose;
      const changeRate = prevClose ? Math.round((change / prevClose) * 10000) / 100 : 0;

      setQuote((prev) => ({
        ...prev,
        price: value,
        change,
        changeRate,
        volume: Math.max(0, prev.volume + Math.floor(rand(5000, 50000))),
        updatedAt: new Date().toISOString(),
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, [base, initialSeries, market]);

  return { initialSeries, livePoint, quote };
}