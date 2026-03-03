import type { Quote } from "../types";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export default function QuoteCard({
  q,
  selected,
  onClick,
}: {
  q: Quote;
  selected?: boolean;
  onClick?: () => void;
}) {
  const up = q.changeRate > 0;
  const down = q.changeRate < 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "text-left rounded-2xl border bg-zinc-900/40 p-4 shadow-sm backdrop-blur",
        "transition hover:bg-zinc-900/60",
        selected
          ? "border-indigo-500/60 ring-1 ring-indigo-500/30"
          : "border-zinc-800 hover:border-zinc-600"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-semibold text-zinc-50">{q.name}</div>
          <div className="mt-1 text-xs text-zinc-400">{q.code}</div>
        </div>

        <span
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-medium",
            up
              ? "border-emerald-700/40 bg-emerald-500/10 text-emerald-300"
              : down
              ? "border-rose-700/40 bg-rose-500/10 text-rose-300"
              : "border-zinc-700 bg-zinc-800/40 text-zinc-200"
          )}
        >
          {q.change.toLocaleString()} ({q.changeRate}%)
        </span>
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="text-3xl font-extrabold tracking-tight text-zinc-50">
          {q.price.toLocaleString()}
        </div>

        <div className="text-right">
          <div className="text-xs text-zinc-400">거래량</div>
          <div className="text-sm font-semibold text-zinc-100">
            {q.volume.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-xs text-zinc-500">
          업데이트: {new Date(q.updatedAt).toLocaleTimeString()}
        </div>

        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[11px]",
            selected ? "bg-indigo-500/15 text-indigo-200" : "bg-zinc-800/40 text-zinc-300"
          )}
        >
          {selected ? "선택됨" : "클릭해서 차트 보기"}
        </span>
      </div>
    </button>
  );
}