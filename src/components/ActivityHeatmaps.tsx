"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

interface HeatmapDay {
    date: string;
    count: number;
    level: 0 | 1 | 2 | 3 | 4;
}

interface StatsResponse {
    github: HeatmapDay[];
    leetcode: HeatmapDay[];
    handles: {
        github: string;
        leetcode: string;
    };
}

type Platform = "github" | "leetcode";

const LEVEL_COLORS: Record<0 | 1 | 2 | 3 | 4, string> = {
    0: "bg-white/[0.04]",
    1: "bg-emerald-950/90",
    2: "bg-emerald-700/80",
    3: "bg-emerald-500/90",
    4: "bg-emerald-400",
};

function GitHubIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
            <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.69-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
        </svg>
    );
}

function LeetCodeIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
            <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
        </svg>
    );
}

function HeatmapCard({
    title,
    handle,
    href,
    days,
    unit,
    loading,
}: {
    title: string;
    handle: string;
    href: string;
    days: HeatmapDay[];
    unit: string;
    loading: boolean;
}) {
    const [hovered, setHovered] = useState<HeatmapDay | null>(null);
    const total = days.reduce((sum, d) => sum + d.count, 0);

    const weeks: HeatmapDay[][] = [];
    for (let i = 0; i < days.length; i += 7) {
        weeks.push(days.slice(i, i + 7));
    }

    return (
        <Card className="border-zinc-800/80 bg-[#0b0b0b] text-zinc-100 shadow-none">
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <CardTitle className="text-base font-medium">
                        <a
                            href={href}
                            target="_blank"
                            rel="noreferrer"
                            className="group inline-flex items-center gap-1.5 text-zinc-100 transition hover:text-emerald-400"
                        >
                            {title}
                            <span className="font-mono text-xs font-normal text-zinc-500">
                                @{handle}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-400" />
                        </a>
                    </CardTitle>
                    <CardDescription className="font-mono text-xs text-zinc-500">
                        Last 365 days of {unit}
                    </CardDescription>
                </div>

                <p className="font-mono text-xs text-zinc-400">
                    {hovered ? (
                        <>
                            <span className="text-emerald-400">{hovered.count}</span> {unit} on{" "}
                            <span className="text-zinc-200">{hovered.date}</span>
                        </>
                    ) : loading ? (
                        "Loading..."
                    ) : (
                        <>
                            <span className="text-zinc-100">{total}</span> {unit} in the past year
                        </>
                    )}
                </p>
            </CardHeader>

            <CardContent>
                <div className="overflow-x-auto pb-2">
                    {loading ? (
                        <div className="h-[106px] w-full animate-pulse rounded-md bg-zinc-900/60" />
                    ) : days.length === 0 ? (
                        <div className="flex h-[106px] items-center justify-center rounded-md border border-dashed border-zinc-800 font-mono text-xs text-zinc-500">
                            No data yet — verify handle in src/data/portfolio.ts
                        </div>
                    ) : (
                        <div
                            className="flex w-full min-w-[680px] gap-1"
                            onMouseLeave={() => setHovered(null)}
                        >
                            {weeks.map((week, wIdx) => (
                                <div key={wIdx} className="flex flex-1 flex-col gap-1">
                                    {week.map((day) => (
                                        <div
                                            key={day.date}
                                            onMouseEnter={() => setHovered(day)}
                                            title={`${day.count} ${unit} on ${day.date}`}
                                            className={`aspect-square w-full rounded-[2px] transition-transform duration-100 hover:scale-110 ${LEVEL_COLORS[day.level]}`}
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="mt-3 flex items-center justify-end gap-1.5 font-mono text-[10px] text-zinc-500">
                    <span>Less</span>
                    {([0, 1, 2, 3, 4] as const).map((lvl) => (
                        <span
                            key={lvl}
                            className={`h-2.5 w-2.5 rounded-[2px] ${LEVEL_COLORS[lvl]}`}
                        />
                    ))}
                    <span>More</span>
                </div>
            </CardContent>
        </Card>
    );
}

export function ActivityHeatmaps() {
    const [active, setActive] = useState<Platform>("github");
    const [data, setData] = useState<StatsResponse | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;
        fetch("/api/stats")
            .then((res) => res.json())
            .then((json: StatsResponse) => {
                if (mounted) setData(json);
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });
        return () => {
            mounted = false;
        };
    }, []);

    const ghHandle = data?.handles.github ?? "github";
    const lcHandle = data?.handles.leetcode ?? "neuralish";

    const platforms: {
        id: Platform;
        label: string;
        icon: React.ReactNode;
    }[] = [
            {
                id: "github",
                label: "GitHub",
                icon: <GitHubIcon className="h-3.5 w-3.5" />,
            },
            {
                id: "leetcode",
                label: "LeetCode",
                icon: <LeetCodeIcon className="h-3.5 w-3.5" />,
            },
        ];

    return (
        <section className="w-full px-6 py-24 sm:px-10 lg:px-16 xl:px-20">
            <div className="mb-8 flex flex-col items-start gap-5">
                <div>
                    <p className="mb-2 font-mono text-xs uppercase tracking-widest text-zinc-500">
                        Consistency
                    </p>
                    <h2 className="text-3xl font-medium tracking-tight text-zinc-100 sm:text-4xl">
                        Activity
                    </h2>
                </div>

                <ButtonGroup className="rounded-md border border-zinc-800/80 bg-[#0b0b0b] p-0.5">
                    {platforms.map((item) => {
                        const isActive = active === item.id;
                        return (
                            <Button
                                key={item.id}
                                variant="ghost"
                                size="sm"
                                onClick={() => setActive(item.id)}
                                className={`relative gap-2 rounded-sm bg-transparent font-mono text-xs transition-colors hover:bg-transparent ${isActive
                                        ? "text-zinc-950 hover:text-zinc-950"
                                        : "text-zinc-300 hover:text-white"
                                    }`}
                            >
                                {isActive && (
                                    <motion.span
                                        layoutId="activity-tab-pill"
                                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                                        className="absolute inset-0 rounded-sm bg-zinc-100"
                                    />
                                )}
                                <span className="relative z-10 flex items-center gap-2">
                                    {item.icon}
                                    {item.label}
                                </span>
                            </Button>
                        );
                    })}
                </ButtonGroup>
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={active}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                >
                    {active === "github" ? (
                        <HeatmapCard
                            title="GitHub"
                            handle={ghHandle}
                            href={`https://github.com/${ghHandle}`}
                            days={data?.github ?? []}
                            unit="contributions"
                            loading={loading}
                        />
                    ) : (
                        <HeatmapCard
                            title="LeetCode"
                            handle={lcHandle}
                            href={`https://leetcode.com/u/${lcHandle}/`}
                            days={data?.leetcode ?? []}
                            unit="submissions"
                            loading={loading}
                        />
                    )}
                </motion.div>
            </AnimatePresence>
        </section>
    );
}