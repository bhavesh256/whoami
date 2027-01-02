"use client";

import { useEffect, useRef, useState } from "react";

interface WakeWaveProps {
  height?: number;
  restHeight?: number;
  barWidth?: number;
  gap?: number;
  reach?: number; // radius in number of bars around the cursor
  fillColor?: string;
  trackColor?: string;
  className?: string;
}

// Deterministic per-bar traits so bars rise/dip independently without hydration mismatch
function getBaseHeightFactor(index: number): number {
  const wave =
    Math.sin(index * 0.65) * 0.45 +
    Math.sin(index * 1.43 + 1.2) * 0.35 +
    Math.cos(index * 2.17 + 0.4) * 0.2;
  return Math.max(0.15, Math.min(1, 0.5 + wave * 0.42));
}

export function WakeWave({
  height = 56,
  restHeight = 12,
  barWidth = 3,
  gap = 6,
  reach = 6,
  fillColor = "#ecece4",
  trackColor = "#27272a",
  className = "",
}: WakeWaveProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const barsRef = useRef<(HTMLDivElement | null)[]>([]);
  const pointerIndexRef = useRef<number | null>(null);
  const currentHeightsRef = useRef<number[]>([]);
  const baseFactorsRef = useRef<number[]>([]);
  const [barCount, setBarCount] = useState(0);

  // Measure container width and fit bars edge-to-edge
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateCount = () => {
      const width = el.clientWidth;
      const count = Math.max(12, Math.floor((width + gap) / (barWidth + gap)));
      const factors = Array.from({ length: count }, (_, i) =>
        getBaseHeightFactor(i),
      );
      baseFactorsRef.current = factors;
      currentHeightsRef.current = factors.map((f) =>
        Math.max(4, restHeight * (0.45 + f * 0.9)),
      );
      setBarCount(count);
    };

    updateCount();
    const observer = new ResizeObserver(updateCount);
    observer.observe(el);
    return () => observer.disconnect();
  }, [barWidth, gap, restHeight]);

  // Smoothly animate variable, non-monotonic peaks around the cursor radius
  useEffect(() => {
    if (!barCount) return;

    let rafId = 0;

    const tick = (now: number) => {
      const t = now * 0.005;
      const activeIdx = pointerIndexRef.current;

      for (let i = 0; i < barCount; i++) {
        const baseFactor = baseFactorsRef.current[i] ?? 0.5;
        const barRest = Math.max(4, restHeight * (0.45 + baseFactor * 0.9));

        let influence = 0;
        if (activeIdx !== null) {
          const dist = Math.abs(i - activeIdx);
          if (dist < reach) {
            const envelope = Math.cos((dist / reach) * (Math.PI / 2)) ** 1.6;

            // Independent oscillating highs & lows per bar inside the hover radius
            const flicker =
              Math.abs(Math.sin(i * 1.9 + t * (1.2 + baseFactor))) * 0.65 +
              Math.abs(Math.cos(i * 0.85 - t * 1.7 + activeIdx * 0.4)) * 0.35;

            // Wider range (0.18 to 1.0) so adjacent bars jump tall and dip low
            influence = envelope * (0.18 + flicker * 0.82);
          }
        }

        const targetHeight = barRest + (height - barRest) * influence;
        const prev = currentHeightsRef.current[i] ?? barRest;
        const next = prev + (targetHeight - prev) * 0.22;
        currentHeightsRef.current[i] = next;

        const bar = barsRef.current[i];
        if (bar) {
          bar.style.height = `${next}px`;
          bar.style.backgroundColor = influence > 0.12 ? fillColor : trackColor;
          bar.style.opacity = `${0.4 + baseFactor * 0.25 + influence * 0.35}`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [barCount, height, restHeight, reach, fillColor, trackColor]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || barCount <= 1) return;
    const ratio = (e.clientX - rect.left) / rect.width;
    pointerIndexRef.current = ratio * (barCount - 1);
  };

  return (
    <div
      className={`w-full bg-[#050505] px-6 py-8 sm:px-10 lg:px-16 xl:px-20 ${className}`}
    >
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          pointerIndexRef.current = null;
        }}
        style={{ height, gap }}
        className="flex w-full cursor-crosshair items-center justify-between"
        aria-hidden="true"
      >
        {Array.from({ length: barCount }).map((_, idx) => (
          <div
            key={idx}
            ref={(el) => {
              barsRef.current[idx] = el;
            }}
            style={{
              width: barWidth,
              height: restHeight,
              backgroundColor: trackColor,
            }}
            className="shrink-0 rounded-full transition-colors duration-150"
          />
        ))}
      </div>
    </div>
  );
}
