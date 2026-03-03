import { useEffect, useMemo, useRef } from "react";
import {
  AreaSeries,
  ColorType,
  createChart,
  type IChartApi,
  type ISeriesApi,
  type Time,
} from "lightweight-charts";

export type PricePoint = { time: Time; value: number };

type Props = {
  title: string;
  subtitle?: string;

  // 최초 한 번만 넣어줄 초기 데이터
  initialSeries: PricePoint[];

  // 실시간으로 들어오는 “마지막 포인트”(새로운 time이면 이어붙임, 같은 time이면 덮어씀)
  livePoint?: PricePoint;

  // 종목/탭 바뀔 때 차트 리셋용 키
  resetKey?: string;
};

export default function PriceChart({
  title,
  subtitle,
  initialSeries,
  livePoint,
  resetKey,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const areaRef = useRef<ISeriesApi<"Area"> | null>(null);
  const lastTimeRef = useRef<Time | null>(null);

  const options = useMemo(
    () => ({
      layout: {
        background: { type: ColorType.Solid as const, color: "transparent" },
        textColor: "rgba(244, 244, 245, 0.9)",
      },
      grid: {
        vertLines: { color: "rgba(63, 63, 70, 0.25)" },
        horzLines: { color: "rgba(63, 63, 70, 0.25)" },
      },
      rightPriceScale: { borderColor: "rgba(63, 63, 70, 0.45)" },
      timeScale: {
        borderColor: "rgba(63, 63, 70, 0.45)",
        timeVisible: true,
        secondsVisible: true,
      },
      crosshair: {
        vertLine: { color: "rgba(161, 161, 170, 0.35)" },
        horzLine: { color: "rgba(161, 161, 170, 0.35)" },
      },
    }),
    []
  );

  // resetKey가 바뀌면 차트를 새로 생성(탭 전환 시 깔끔)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const chart = createChart(el, {
      ...options,
      width: el.clientWidth,
      height: el.clientHeight,
    });

    const area = chart.addSeries(AreaSeries, {
      lineWidth: 2,
      lineColor: "rgba(99, 102, 241, 0.9)",
      topColor: "rgba(99, 102, 241, 0.25)",
      bottomColor: "rgba(99, 102, 241, 0.02)",
    });

    area.setData(initialSeries);
    lastTimeRef.current = initialSeries.at(-1)?.time ?? null;

    // 최근 구간이 잘 보이도록 살짝 오른쪽 여유
    chart.timeScale().scrollToRealTime();

    chartRef.current = chart;
    areaRef.current = area;

    const ro = new ResizeObserver(() => {
      if (!containerRef.current || !chartRef.current) return;
      chartRef.current.applyOptions({
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight,
      });
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      areaRef.current = null;
      lastTimeRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options, resetKey]); // ✅ resetKey가 바뀌면 재생성

  // 실시간 포인트 들어오면 update()로 자연스럽게 이어붙임
  useEffect(() => {
    if (!livePoint || !areaRef.current || !chartRef.current) return;

    areaRef.current.update(livePoint);

    // 최신으로 살짝 따라가기(사용자가 드래그하면 자동 따라가기 끌 수도 있지만 일단 간단히)
    chartRef.current.timeScale().scrollToRealTime();
    lastTimeRef.current = livePoint.time;
  }, [livePoint]);

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">{title}</div>
          {subtitle ? <div className="mt-1 text-xs text-zinc-400">{subtitle}</div> : null}
        </div>
      </div>

      <div className="mt-4 h-64 rounded-xl border border-zinc-800 bg-zinc-950/30">
        <div ref={containerRef} className="h-full w-full" />
      </div>
    </div>
  );
}