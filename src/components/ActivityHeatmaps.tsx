"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { SITE_CONFIG } from "@/data/portfolio";

type Platform = "github" | "leetcode";

interface ActivityDay {
  date: string;
  count: number;
  level?: number;
}

interface ActivityResponse {
  total: number;
  days: ActivityDay[];
}

interface HoveredCell {
  date: string;
  count: number;
  x: number;
  y: number;
}

interface GitHubApiResponse {
  contributions?: ActivityDay[];
}

interface LeetCodeApiResponse {
  submissionCalendar?: Record<string, number>;
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.69-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LeetCodeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M16.102 17.93l-2.697 2.607c-.466.467-1.111.662-1.823.662s-1.357-.195-1.824-.662l-4.332-4.363c-.467-.467-.702-1.15-.702-1.863s.235-1.357.702-1.824l4.319-4.38c.467-.467 1.125-.645 1.837-.645s1.357.195 1.823.662l2.697 2.606c.514.515 1.365.497 1.9-.038.535-.536.553-1.387.039-1.901l-2.609-2.636a5.055 5.055 0 0 0-2.445-1.337l2.467-2.503c.516-.514.498-1.366-.037-1.901-.535-.535-1.387-.552-1.902-.038l-10.1 10.101c-.981.982-1.494 2.337-1.494 3.835 0 1.498.513 2.895 1.494 3.875l4.347 4.361c.981.979 2.337 1.452 3.834 1.452s2.853-.512 3.835-1.494l2.609-2.637c.514-.514.496-1.365-.039-1.9s-1.386-.553-1.899-.039z" />
      <path d="M20.811 13.01H10.666c-.702 0-1.27.604-1.27 1.346s.568 1.346 1.27 1.346h10.145c.701 0 1.27-.604 1.27-1.346s-.569-1.346-1.27-1.346z" />
    </svg>
  );
}

function getLevel(count: number, max: number): number {
  if (count <= 0) return 0;
  if (max <= 4) return Math.min(count, 4);
  const ratio = count / max;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

function getColorClass(level: number, platform: Platform): string {
  if (platform === "github") {
    return [
      "bg-zinc-900",
      "bg-emerald-950",
      "bg-emerald-800/80",
      "bg-emerald-600",
      "bg-emerald-400",
    ][level];
  }
  return [
    "bg-zinc-900",
    "bg-amber-950",
    "bg-amber-800/80",
    "bg-amber-600",
    "bg-amber-400",
  ][level];
}

function formatDate(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function normalizeGitHub(json: GitHubApiResponse): ActivityResponse {
  const days = json.contributions ?? [];
  const total = days.reduce((sum, day) => sum + (day.count || 0), 0);
  return { total, days };
}

function normalizeLeetCode(json: LeetCodeApiResponse): ActivityResponse {
  const calendar = json.submissionCalendar ?? {};
  const countsByDate = new Map<string, number>();

  for (const [timestamp, count] of Object.entries(calendar)) {
    const ms = Number(timestamp) * 1000;
    if (Number.isNaN(ms)) continue;
    const dateKey = new Date(ms).toISOString().slice(0, 10);
    countsByDate.set(
      dateKey,
      (countsByDate.get(dateKey) ?? 0) + Number(count || 0),
    );
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const days: ActivityDay[] = [];
  let total = 0;

  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    const dateKey = d.toISOString().slice(0, 10);
    const count = countsByDate.get(dateKey) ?? 0;
    total += count;
    days.push({ date: dateKey, count });
  }

  return { total, days };
}

export function ActivityHeatmaps() {
  const [activeTab, setActiveTab] = useState<Platform>("github");
  const [data, setData] = useState<Partial<Record<Platform, ActivityResponse>>>(
    {},
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [hovered, setHovered] = useState<HoveredCell | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (data[activeTab]) {
        setLoading(false);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/${activeTab}`);
        if (!res.ok) throw new Error("Failed to load activity");

        const normalized =
          activeTab === "github"
            ? normalizeGitHub(await res.json())
            : normalizeLeetCode(await res.json());

        if (!cancelled) {
          setData((prev) => ({ ...prev, [activeTab]: normalized }));
        }
      } catch {
        if (!cancelled) {
          setError(`Unable to load ${activeTab} activity right now.`);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [activeTab, data]);

  const current = data[activeTab];
  const days = current?.days ?? [];
  const total = current?.total ?? 0;

  const { weeks, maxCount } = useMemo(() => {
    if (!days.length) {
      return { weeks: [] as (ActivityDay | null)[][], maxCount: 0 };
    }

    const max = Math.max(...days.map((d) => d.count), 0);
    const firstDate = new Date(`${days[0].date}T00:00:00`);
    const leadingEmpty = Number.isNaN(firstDate.getTime())
      ? 0
      : firstDate.getDay();

    const padded: (ActivityDay | null)[] = [
      ...Array.from({ length: leadingEmpty }, () => null),
      ...days,
    ];

    const cols: (ActivityDay | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      cols.push(padded.slice(i, i + 7));
    }
    return { weeks: cols, maxCount: max };
  }, [days]);

  const isGitHub = activeTab === "github";
  const unit = isGitHub ? "contribution" : "submission";
  const profileUrl = isGitHub
    ? SITE_CONFIG.socials.github
    : SITE_CONFIG.socials.leetcode;
  const handle = isGitHub
    ? SITE_CONFIG.githubUsername
    : SITE_CONFIG.leetcodeUsername;

  const handleCellEnter = (
    e: React.MouseEvent<HTMLDivElement>,
    day: ActivityDay,
  ) => {
    const containerRect = containerRef.current?.getBoundingClientRect();
    const cellRect = e.currentTarget.getBoundingClientRect();
    if (!containerRect) return;

    setHovered({
      date: day.date,
      count: day.count,
      x: cellRect.left - containerRect.left + cellRect.width / 2,
      y: cellRect.top - containerRect.top,
    });
  };

  return (
    <section
      id="activity"
      className="w-full bg-[#050505] px-6 py-16 sm:px-10 sm:py-20 lg:px-16 xl:px-20"
    >
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="text-3xl font-medium tracking-tight text-[#ecece4] sm:text-4xl">
          Coding Activity
        </h2>

        {/* Tab switcher */}
        <div className="inline-flex w-fit items-center gap-1 rounded-full border border-zinc-800/80 bg-[#0b0b0b] p-1">
          {(["github", "leetcode"] as Platform[]).map((platform) => {
            const active = activeTab === platform;
            const isGH = platform === "github";

            return (
              <button
                key={platform}
                type="button"
                onClick={() => {
                  setHovered(null);
                  setActiveTab(platform);
                }}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-xs transition ${
                  active
                    ? isGH
                      ? "border border-emerald-500/40 bg-emerald-500/10 text-zinc-100"
                      : "border border-amber-500/40 bg-amber-500/10 text-zinc-100"
                    : "border border-transparent text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {isGH ? (
                  <GitHubIcon className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                ) : (
                  <LeetCodeIcon className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                )}
                <span>{isGH ? "GitHub" : "LeetCode"}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Heatmap card — kept free of overflow-hidden so tooltips never clip */}
      <div
        ref={containerRef}
        onMouseLeave={() => setHovered(null)}
        className="relative rounded-2xl border border-zinc-800/80 bg-[#0b0b0b] p-6"
      >
        {/* Floating hover tooltip */}
        {hovered && (
          <div
            style={{ left: hovered.x, top: hovered.y - 8 }}
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border border-zinc-700/80 bg-[#050505] px-2.5 py-1 font-mono text-[11px] text-zinc-200 shadow-lg"
          >
            <span
              className={`font-medium ${
                isGitHub ? "text-emerald-400" : "text-amber-400"
              }`}
            >
              {hovered.count} {hovered.count === 1 ? unit : `${unit}s`}
            </span>
            <span className="text-zinc-500">
              {" "}
              on {formatDate(hovered.date)}
            </span>
          </div>
        )}

        {/* Card Header */}
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <a
              href={profileUrl}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-zinc-100 transition hover:text-[#ecece4]"
            >
              <span>{isGitHub ? "GitHub" : "LeetCode"}</span>
              <span className="font-mono text-xs text-zinc-500">@{handle}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-300" />
            </a>
            <p className="mt-1 font-mono text-[11px] text-zinc-500">
              Last 365 days of {unit}s
            </p>
          </div>

          <p className="font-mono text-xs text-zinc-400">
            <span className="font-medium text-zinc-100">{total}</span> {unit}s
            in the past year
          </p>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex h-[108px] items-center justify-center font-mono text-xs text-zinc-500">
            Loading {isGitHub ? "GitHub" : "LeetCode"} activity…
          </div>
        ) : error ? (
          <div className="flex h-[108px] items-center justify-center font-mono text-xs text-zinc-500">
            {error}
          </div>
        ) : (
          <div className="overflow-x-auto pb-1">
            <div className="flex w-full min-w-[680px] gap-[4px]">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-1 flex-col gap-[4px]">
                  {week.map((day, dIdx) => {
                    if (!day) {
                      return (
                        <div
                          key={`empty-${wIdx}-${dIdx}`}
                          className="aspect-square w-full rounded-[3px] bg-transparent"
                        />
                      );
                    }

                    const level =
                      typeof day.level === "number"
                        ? day.level
                        : getLevel(day.count, maxCount);

                    return (
                      <div
                        key={day.date}
                        onMouseEnter={(e) => handleCellEnter(e, day)}
                        onMouseLeave={() => setHovered(null)}
                        className={`aspect-square w-full cursor-pointer rounded-[3px] transition-transform hover:scale-125 ${getColorClass(
                          level,
                          activeTab,
                        )}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
