import { useEffect, useMemo, useRef, useState } from "react";

export type WatchRow = {
  name: string;
  code: string;
  price: number;
  changeRate: number; // %
  volume: number;
};

type RowInternal = WatchRow & {
  prevClose: number;
  lastPrice: number;
  flash?: "up" | "down";
};

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function nextPrice(prev: number, volPct: number) {
  const pct = rand(-volPct, volPct);
  return Math.max(1, prev * (1 + pct / 100));
}

export function useLiveMockWatchlist() {
  // 초기 목록(원하는 종목으로 바꿔도 OK)
  const initial = useMemo<RowInternal[]>(
    () => [
      { name: "삼성전자", code: "005930", price: 72500, changeRate: 0, volume: 13200456, prevClose: 72100, lastPrice: 72500 },
      { name: "SK하이닉스", code: "000660", price: 171000, changeRate: 0, volume: 4231123, prevClose: 172200, lastPrice: 171000 },
      { name: "NAVER", code: "035420", price: 198500, changeRate: 0, volume: 811223, prevClose: 196300, lastPrice: 198500 },
      { name: "카카오", code: "035720", price: 49800, changeRate: 0, volume: 2539910, prevClose: 49950, lastPrice: 49800 },
      { name: "셀트리온", code: "068270", price: 168500, changeRate: 0, volume: 402110, prevClose: 168350, lastPrice: 168500 },
    ].map((r) => {
      const changeRate = r.prevClose ? Math.round(((r.price - r.prevClose) / r.prevClose) * 10000) / 100 : 0;
      return { ...r, changeRate };
    }),
    []
  );

  const [rows, setRows] = useState<RowInternal[]>(initial);

  // tick 가격을 ref로 보관(렌더 최소화)
  const pricesRef = useRef<Record<string, number>>(
    Object.fromEntries(initial.map((r) => [r.code, r.price]))
  );

  useEffect(() => {
    const t = setInterval(() => {
      setRows((prev) =>
        prev.map((r) => {
          // 종목별 변동성(대충 차등)
          const vol = r.code === "000660" ? 0.18 : r.code === "005930" ? 0.10 : 0.14;

          const oldPrice = pricesRef.current[r.code] ?? r.price;
          const newPrice = Math.round(nextPrice(oldPrice, vol));

          pricesRef.current[r.code] = newPrice;

          const changeRate = r.prevClose
            ? Math.round(((newPrice - r.prevClose) / r.prevClose) * 10000) / 100
            : 0;

          const flash: RowInternal["flash"] =
            newPrice > r.lastPrice ? "up" : newPrice < r.lastPrice ? "down" : undefined;

          return {
            ...r,
            lastPrice: newPrice,
            price: newPrice,
            changeRate,
            volume: Math.max(0, r.volume + Math.floor(rand(1000, 25000))),
            flash,
          };
        })
      );
    }, 1000);

    return () => clearInterval(t);
  }, []);

  // flash는 잠깐만 유지되도록 350ms 후 제거
  useEffect(() => {
    const timeout = setTimeout(() => {
      setRows((prev) => prev.map((r) => ({ ...r, flash: undefined })));
    }, 350);
    return () => clearTimeout(timeout);
  }, [rows.map((r) => `${r.code}:${r.price}`).join("|")]); // price 변할 때마다 트리거

  // 외부에는 WatchRow 형태로 반환(내부 필드 숨김)
  const publicRows: WatchRow[] = rows.map(({ prevClose, lastPrice, flash, ...rest }) => rest);

  // 테이블에서 플래시 표현 위해 flashMap도 같이 제공
  const flashMap = useMemo(
    () => Object.fromEntries(rows.map((r) => [r.code, r.flash])),
    [rows]
  );

  return { rows: publicRows, flashMap };
}