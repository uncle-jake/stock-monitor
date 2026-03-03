import { useEffect, useMemo, useRef, useState } from "react";
import type { Time } from "lightweight-charts";
import type { Quote } from "../types";
import type { PricePoint } from "../components/PriceChart";

export type MarketKey = "KOSPI" | "KOSDAQ";

type MarketState = {
  quote: Quote;
  initialSeries: PricePoint[];
  livePoint?: PricePoint;
};

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function nextPrice(prev: number, volatility: number) {
  const pct = rand(-volatility, volatility);
  return Math.max(1, prev * (1 + pct / 100));
}

function buildInitialSeries(base: number, market: MarketKey): PricePoint[] {
  const points: PricePoint[] = [];
  const now = Math.floor(Date.now() / 1000);
  let v = base;

  for (let i = 90; i > 0; i--) {
    const t = (now - i * 5) as unknown as Time;
    v = nextPrice(v, market === "KOSPI" ? 0.08 : 0.12);
    points.push({ time: t, value: Math.round(v) });
  }
  return points;
}

function makeQuote(market: MarketKey, price: number, prevClose: number): Quote {
  const change = price - prevClose;
  const changeRate = prevClose ? Math.round((change / prevClose) * 10000) / 100 : 0;

  return {
    code: market === "KOSPI" ? "069500" : "229200",
    name: market === "KOSPI" ? "KOSPI (KODEX 200)" : "KOSDAQ (KODEX 코스닥150)",
    price,
    change,
    changeRate,
    volume: Math.floor(rand(200_000, 8_000_000)),
    updatedAt: new Date().toISOString(),
  };
}

export function useLiveMockMarkets() {
  // 기준 가격(원하는 값으로 바꿔도 됨)
  const bases = useMemo(
    () => ({
      KOSPI: 32450,
      KOSDAQ: 13890,
    }),
    []
  );

  // 시장별 prevClose(전일 종가 느낌) 고정
  const prevCloseRef = useRef<Record<MarketKey, number>>({
    KOSPI: bases.KOSPI,
    KOSDAQ: bases.KOSDAQ,
  });

  // 시장별 초기 시리즈(한 번만 생성)
  const initialSeriesMap = useMemo<Record<MarketKey, PricePoint[]>>(() => {
    const kospi = buildInitialSeries(bases.KOSPI, "KOSPI");
    const kosdaq = buildInitialSeries(bases.KOSDAQ, "KOSDAQ");

    prevCloseRef.current.KOSPI = kospi[0]?.value ?? bases.KOSPI;
    prevCloseRef.current.KOSDAQ = kosdaq[0]?.value ?? bases.KOSDAQ;

    return { KOSPI: kospi, KOSDAQ: kosdaq };
  }, [bases]);

  const [state, setState] = useState<Record<MarketKey, MarketState>>(() => {
    const kpLast = initialSeriesMap.KOSPI.at(-1)?.value ?? bases.KOSPI;
    const kqLast = initialSeriesMap.KOSDAQ.at(-1)?.value ?? bases.KOSDAQ;

    return {
      KOSPI: {
        initialSeries: initialSeriesMap.KOSPI,
        livePoint: undefined,
        quote: makeQuote("KOSPI", kpLast, prevCloseRef.current.KOSPI),
      },
      KOSDAQ: {
        initialSeries: initialSeriesMap.KOSDAQ,
        livePoint: undefined,
        quote: makeQuote("KOSDAQ", kqLast, prevCloseRef.current.KOSDAQ),
      },
    };
  });

  // 틱 가격은 ref로 들고 1초마다 업데이트
  const pricesRef = useRef<Record<MarketKey, number>>({
    KOSPI: state.KOSPI.quote.price,
    KOSDAQ: state.KOSDAQ.quote.price,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = Math.floor(Date.now() / 1000) as unknown as Time;

      const nextKp = Math.round(nextPrice(pricesRef.current.KOSPI, 0.06));
      const nextKq = Math.round(nextPrice(pricesRef.current.KOSDAQ, 0.10));

      pricesRef.current.KOSPI = nextKp;
      pricesRef.current.KOSDAQ = nextKq;

      setState((prev) => {
        const kpPrevClose = prevCloseRef.current.KOSPI;
        const kqPrevClose = prevCloseRef.current.KOSDAQ;

        const kpQuote = {
          ...makeQuote("KOSPI", nextKp, kpPrevClose),
          volume: Math.max(0, prev.KOSPI.quote.volume + Math.floor(rand(5000, 50000))),
        };

        const kqQuote = {
          ...makeQuote("KOSDAQ", nextKq, kqPrevClose),
          volume: Math.max(0, prev.KOSDAQ.quote.volume + Math.floor(rand(5000, 50000))),
        };

        return {
          KOSPI: {
            ...prev.KOSPI,
            livePoint: { time: now, value: nextKp },
            quote: kpQuote,
          },
          KOSDAQ: {
            ...prev.KOSDAQ,
            livePoint: { time: now, value: nextKq },
            quote: kqQuote,
          },
        };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return state; // { KOSPI: {quote, initialSeries, livePoint}, KOSDAQ: {...} }
}