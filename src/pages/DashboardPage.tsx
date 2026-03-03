import { useMemo, useState } from "react";
import PriceChart from "../features/market/components/PriceChart";
import QuoteCard from "../features/market/components/QuoteCard";
import { useLiveMockMarkets, type MarketKey } from "../features/market/hooks/useLiveMockMarkets";

import WatchlistTable from "../features/market/components/WatchlistTable";
import { useLiveMockWatchlist } from "../features/market/hooks/useLiveMockWatchlist";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export default function DashboardPage() {
  // ✅ 2개 시장(KOSPI/KOSDAQ) 동시에 움직이는 목업
  const markets = useLiveMockMarkets();
  const [selected, setSelected] = useState<MarketKey>("KOSPI");

  // ✅ 관심종목도 1초마다 움직이게
  const { rows: watchRows, flashMap } = useLiveMockWatchlist();

  const selectedState = markets[selected];

  const subtitle = useMemo(() => {
    return `LIVE · 1초 틱 · ${new Date(selectedState.quote.updatedAt).toLocaleTimeString()}`;
  }, [selectedState.quote.updatedAt]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      {/* subtle background glow */}
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-60">
        <div className="absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute top-40 right-[-80px] h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6">
        {/* Header */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
              KOSPI / KOSDAQ Monitor
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              카드/차트/관심종목이 모두 LIVE(목업)로 움직입니다.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/40 px-3 py-1 text-xs text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
              LIVE
            </span>

            <span className="rounded-full border border-zinc-800 bg-zinc-900/40 px-3 py-1 text-xs text-zinc-300">
              선택: <span className="text-zinc-100">{selected}</span>
            </span>
          </div>
        </header>

        {/* ✅ Section 1: 2 Cards Live */}
        <section className="mt-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">지수 모니터</div>
              <div className="mt-1 text-xs text-zinc-400">
                KOSPI/KOSDAQ 카드가 동시에 갱신됩니다. (클릭해서 차트 전환)
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {(["KOSPI", "KOSDAQ"] as const).map((k) => (
              <QuoteCard
                key={k}
                q={markets[k].quote}
                selected={k === selected}
                onClick={() => setSelected(k)}
              />
            ))}
          </div>
        </section>

        {/* ✅ Section 2: Chart (switches with selected market) */}
        <section className="mt-6">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-sm font-semibold">{selected} 차트</div>
                <div className="mt-1 text-xs text-zinc-400">{subtitle}</div>
              </div>

              <div className="flex gap-2">
                {(["KOSPI", "KOSDAQ"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSelected(k)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs transition",
                      k === selected
                        ? "border-zinc-600 bg-zinc-950/60 text-zinc-100"
                        : "border-zinc-800 bg-zinc-950/40 text-zinc-300 hover:border-zinc-600"
                    )}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <PriceChart
                title={`${selected} (mock)`}
                subtitle={subtitle}
                initialSeries={selectedState.initialSeries}
                livePoint={selectedState.livePoint}
                resetKey={selected}
              />
            </div>
          </div>
        </section>

        {/* ✅ Section 3: Watchlist Live (NEW) */}
        <section className="mt-6">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-sm font-semibold">관심종목</div>
                <div className="mt-1 text-xs text-zinc-400">
                  1초마다 가격/등락률/거래량이 갱신되며 가격 변동 시 플래시 표시됩니다.
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-full border border-zinc-800 bg-zinc-950/40 px-3 py-1 text-xs text-zinc-300">
                  mock feed
                </span>
              </div>
            </div>

            <div className="mt-4">
              <WatchlistTable rows={watchRows} flashMap={flashMap} />
            </div>
          </div>
        </section>

        <footer className="mt-6 text-center text-xs text-zinc-500">
          * 지금은 목업 생성기입니다. 백엔드(KIS) 붙이면 훅 내부를 API 호출로 교체하면 됩니다.
        </footer>
      </div>
    </div>
  );
}