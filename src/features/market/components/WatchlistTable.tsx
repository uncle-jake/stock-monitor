export type WatchRow = {
  name: string;
  code: string;
  price: number;
  changeRate: number; // %
  volume: number;
};

type Flash = "up" | "down" | undefined;
type SortKey = "changeRate" | "price" | "volume";
type SortDir = "asc" | "desc";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function sortLabel(k: SortKey) {
  if (k === "changeRate") return "등락률";
  if (k === "price") return "가격";
  return "거래량";
}

export default function WatchlistTable({
  rows,
  flashMap,
}: {
  rows: WatchRow[];
  flashMap?: Record<string, Flash>;
}) {
  const [sortKey, setSortKey] = React.useState<SortKey>("changeRate");
  const [sortDir, setSortDir] = React.useState<SortDir>("desc");

  const sorted = React.useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];

      // 숫자 정렬
      const diff = Number(av) - Number(bv);
      return sortDir === "asc" ? diff : -diff;
    });
    return copy;
  }, [rows, sortKey, sortDir]);

  function selectKey(k: SortKey) {
    // 같은 키를 누르면 방향 토글, 다른 키면 desc로 시작(주식앱 기본)
    if (k === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(k);
      setSortDir("desc");
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800">
      {/* 상단 정렬 바 */}
      <div className="flex flex-col gap-2 border-b border-zinc-800 bg-zinc-950/40 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-zinc-400">
          정렬: <span className="text-zinc-100">{sortLabel(sortKey)}</span>{" "}
          <span className="text-zinc-500">({sortDir === "asc" ? "오름" : "내림"})</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["changeRate", "price", "volume"] as const).map((k) => {
            const active = k === sortKey;
            return (
              <button
                key={k}
                type="button"
                onClick={() => selectKey(k)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs transition",
                  active
                    ? "border-zinc-600 bg-zinc-950/70 text-zinc-100"
                    : "border-zinc-800 bg-zinc-950/40 text-zinc-300 hover:border-zinc-600"
                )}
              >
                {sortLabel(k)}
                {active ? (sortDir === "asc" ? " ▲" : " ▼") : ""}
              </button>
            );
          })}
        </div>
      </div>

      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-zinc-950/50">
          <tr className="text-xs text-zinc-400">
            <th className="px-3 py-2 font-medium">종목</th>
            <th className="px-3 py-2 font-medium">코드</th>
            <th className="px-3 py-2 font-medium">현재가</th>
            <th className="px-3 py-2 font-medium">등락률</th>
            <th className="px-3 py-2 font-medium">거래량</th>
          </tr>
        </thead>

        <tbody className="bg-zinc-900/10">
          {sorted.map((r) => {
            const up = r.changeRate > 0;
            const down = r.changeRate < 0;

            const flash = flashMap?.[r.code];
            const priceFlashCls =
              flash === "up"
                ? "bg-emerald-500/10 ring-1 ring-emerald-500/20"
                : flash === "down"
                ? "bg-rose-500/10 ring-1 ring-rose-500/20"
                : "";

            return (
              <tr
                key={r.code}
                className="border-t border-zinc-800/80 hover:bg-zinc-950/30"
              >
                <td className="px-3 py-2 font-semibold text-zinc-100">{r.name}</td>
                <td className="px-3 py-2 text-zinc-400">{r.code}</td>

                <td className="px-3 py-2">
                  <span
                    className={cn(
                      "inline-flex rounded-lg px-2 py-1 transition tabular-nums",
                      priceFlashCls
                    )}
                  >
                    {r.price.toLocaleString()}
                  </span>
                </td>

                <td className="px-3 py-2">
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-xs tabular-nums",
                      up
                        ? "border-emerald-700/40 bg-emerald-500/10 text-emerald-300"
                        : down
                        ? "border-rose-700/40 bg-rose-500/10 text-rose-300"
                        : "border-zinc-700 bg-zinc-800/40 text-zinc-200"
                    )}
                  >
                    {r.changeRate}%
                  </span>
                </td>

                <td className="px-3 py-2 text-zinc-300 tabular-nums">
                  {r.volume.toLocaleString()}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ✅ React import가 필요해요 (TSX에서 useState/useMemo 쓰니까)
import React from "react";