"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { SITE_CONFIG } from "@/data/portfolio";

type Platform = "github" | "leetcode";

interface DayCell {
    date: string;
    count: number;
    level: 0 | 1 | 2 | 3 | 4;
}

const GITHUB_LEVEL_COLORS = [
    "bg-zinc-900/80",
    "bg-emerald-950/90",
    "bg-emerald-800/80",
    "bg-emerald-600/85",
    "bg-emerald-400",
];

const LEETCODE_LEVEL_COLORS = [
    "bg-zinc-900/80",
    "bg-amber-950/90",
    "bg-amber-700/80",
    "bg-amber-500/85",
    "bg-amber-400",
];

function GitHubIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="#2dba4e"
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
            fill="none"
            className={className}
            aria-hidden="true"
        >
            <path
                d="M16.102 17.93l-2.697 2.607c-.466.467-1.111.662-1.823.662s-1.357-.195-1.824-.662l-4.332-4.363c-.467-.467-.702-1.15-.702-1.863s.235-1.357.702-1.824l4.319-4.38c.467-.467 1.125-.645 1.837-.645s1.357.195 1.823.662l2.697 2.606c.514.515 1.365.497 1.9-.038.535-.536.553-1.387.039-1.901l-2.609-2.636a5.055 5.055 0 0 0-2.445-1.337l2.467-2.503c.516-.514.498-1.366-.037-1.901-.535-.535-1.387-.552-1.902-.038l-10.1 10.101c-.981.982-1.494 2.337-1.494 3.835 0 1.498.513 2.895 1.494 3.875l4.347 4.361c.981.979 2.337 1.452 3.834 1.452s2.853-.512 3.835-1.494l2.609-2.637c.514-.514.496-1.365-.039-1.9s-1.386-.553-1.899-.039z"
                fill="#FFA116"
            />
            <path
                d="M20.811 13.01H10.666c-.702 0-1.27.604-1.27 1.346s.568 1.346 1.27 1.346h10.145c.701 0 1.27-.604 1.27-1.346s-.569-1.346-1.27-1.346z"
                fill="#B3B3B3"
            />
        </svg>
    );
}

function buildEmptyGrid(days = 364): DayCell[] {
    return Array.from({ length: days }, (_, i) => ({
        date: `day-${i}`,
        count: 0,
        level: 0,
    }));
}

function toLevel(count: number): 0 | 1 | 2 | 3 | 4 {
    if (count <= 0) return 0;
    if (count === 1) return 1;
    if (count <= 3) return 2;
    if (count <= 6) return 3;
    return 4;
}

export function ActivityHeatmaps() {
    const [platform, setPlatform] = useState<Platform>("github");
    const [githubData, setGithubData] = useState<DayCell[]>(() => buildEmptyGrid());
    const [githubTotal, setGithubTotal] = useState<number>(0);
    const [leetcodeData, setLeetcodeData] = useState<DayCell[]>(() =>
        buildEmptyGrid()
    );
    const [leetcodeTotal, setLeetcodeTotal] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        let active = true;

        async function load() {
            setLoading(true);
            try {
                const [ghRes, lcRes] = await Promise.allSettled([
                    fetch("/api/github").then((r) => (r.ok ? r.json() : null)),
                    fetch("/api/leetcode").then((r) => (r.ok ? r.json() : null)),
                ]);

                if (!active) return;

                if (ghRes.status === "fulfilled" && ghRes.value?.contributions) {
                    const cells: DayCell[] = ghRes.value.contributions
                        .slice(-364)
                        .map((d: { date: string; count: number; level: number }) => ({
                            date: d.date,
                            count: d.count,
                            level: Math.min(4, Math.max(0, d.level)) as 0 | 1 | 2 | 3 | 4,
                        }));
                    setGithubData(cells);
                    setGithubTotal(
                        cells.reduce((sum, item) => sum + (item.count || 0), 0)
                    );
                }

                if (lcRes.status === "fulfilled" && lcRes.value?.submissionCalendar) {
                    const rawCalendar: Record<string, number> =
                        lcRes.value.submissionCalendar;
                    const byDate = new Map<string, number>();

                    for (const [ts, count] of Object.entries(rawCalendar)) {
                        const iso = new Date(Number(ts) * 1000).toISOString().slice(0, 10);
                        byDate.set(iso, (byDate.get(iso) ?? 0) + Number(count));
                    }

                    const today = new Date();
                    const cells: DayCell[] = [];
                    let total = 0;

                    for (let i = 363; i >= 0; i--) {
                        const d = new Date(today);
                        d.setDate(today.getDate() - i);
                        const iso = d.toISOString().slice(0, 10);
                        const count = byDate.get(iso) ?? 0;
                        total += count;
                        cells.push({ date: iso, count, level: toLevel(count) });
                    }

                    setLeetcodeData(cells);
                    setLeetcodeTotal(total);
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        load();
        return () => {
            active = false;
        };
    }, []);

    const activeData = platform === "github" ? githubData : leetcodeData;
    const activeTotal = platform === "github" ? githubTotal : leetcodeTotal;
    const activePalette =
        platform === "github" ? GITHUB_LEVEL_COLORS : LEETCODE_LEVEL_COLORS;

    const weeks = useMemo(() => {
        const columns: DayCell[][] = [];
        for (let i = 0; i < activeData.length; i += 7) {
            columns.push(activeData.slice(i, i + 7));
        }
        return columns;
    }, [activeData]);

    const profileUrl =
        platform === "github"
            ? SITE_CONFIG.socials.github
            : SITE_CONFIG.socials.leetcode;

    const handle =
        platform === "github"
            ? SITE_CONFIG.githubUsername
            : SITE_CONFIG.leetcodeUsername;

    return (
        <section
            id="activity"
            className="w-full bg-[#050505] px-6 py-16 sm:px-10 sm:py-20 lg:px-16 xl:px-20"
        >
            {/* Header */}
            <div className="mb-6">
                <p className="mb-2 font-mono text-xs uppercase tracking-widest text-zinc-500">
                    Consistency
                </p>
                <h2 className="text-3xl font-medium tracking-tight text-zinc-100 sm:text-4xl">
                    Activity
                </h2>
            </div>

            {/* Toggle row — below the heading, aligned right */}
            <div className="mb-4 flex justify-end">
                <div className="inline-flex w-fit items-center rounded-full border border-zinc-800 bg-[#0d0d0d] p-1">
                    <button
                        type="button"
                        onClick={() => setPlatform("github")}
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-xs transition ${platform === "github"
                                ? "border border-emerald-500/30 bg-zinc-900 text-zinc-100"
                                : "border border-transparent text-zinc-400 hover:text-zinc-200"
                            }`}
                    >
                        <GitHubIcon className="h-3.5 w-3.5" />
                        GitHub
                    </button>

                    <button
                        type="button"
                        onClick={() => setPlatform("leetcode")}
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-xs transition ${platform === "leetcode"
                                ? "border border-amber-500/30 bg-zinc-900 text-zinc-100"
                                : "border border-transparent text-zinc-400 hover:text-zinc-200"
                            }`}
                    >
                        <LeetCodeIcon className="h-3.5 w-3.5" />
                        LeetCode
                    </button>
                </div>
            </div>

            {/* Heatmap card */}
            <div className="overflow-hidden rounded-2xl border border-zinc-800/80 bg-[#0b0b0b] p-5 sm:p-6">
                <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div>
                        <a
                            href={profileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="group inline-flex items-center gap-1.5 text-sm font-medium text-zinc-100 transition hover:text-emerald-400"
                        >
                            <span>{platform === "github" ? "GitHub" : "LeetCode"}</span>
                            <span className="font-mono text-xs text-zinc-500">@{handle}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-400" />
                        </a>
                        <p className="mt-1 font-mono text-[11px] text-zinc-500">
                            {platform === "github"
                                ? "Last 365 days of contributions"
                                : "Last 365 days of submissions"}
                        </p>
                    </div>

                    <p className="font-mono text-xs text-zinc-400">
                        <span className="font-semibold text-zinc-100">
                            {loading ? "—" : activeTotal}
                        </span>{" "}
                        {platform === "github"
                            ? "contributions in the past year"
                            : "submissions in the past year"}
                    </p>
                </div>

                {/* Scrollable grid for smaller viewports */}
                <div className="overflow-x-auto pb-1">
                    <div className="flex min-w-[680px] gap-1">
                        {weeks.map((week, wIdx) => (
                            <div key={wIdx} className="flex flex-1 flex-col gap-1">
                                {week.map((day) => (
                                    <div
                                        key={day.date}
                                        title={`${day.date}: ${day.count}`}
                                        className={`aspect-square w-full rounded-[3px] transition-colors ${activePalette[day.level]
                                            }`}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}