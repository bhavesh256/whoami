import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/data/portfolio";

export interface HeatmapDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

function getLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

async function fetchGitHub(username: string): Promise<HeatmapDay[]> {
  if (!username || username === "your-github-username") return [];

  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];

    const data = await res.json();
    const contributions: { date: string; count: number; level: number }[] =
      data.contributions ?? [];

    return contributions.map((d) => ({
      date: d.date,
      count: d.count,
      level: Math.min(4, Math.max(0, d.level)) as 0 | 1 | 2 | 3 | 4,
    }));
  } catch {
    return [];
  }
}

async function fetchLeetCode(username: string): Promise<HeatmapDay[]> {
  if (!username) return [];

  try {
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 3600 },
      body: JSON.stringify({
        query: `
          query userProfileCalendar($username: String!) {
            matchedUser(username: $username) {
              userCalendar {
                submissionCalendar
              }
            }
          }
        `,
        variables: { username },
      }),
    });

    if (!res.ok) return [];
    const data = await res.json();
    const raw = data?.data?.matchedUser?.userCalendar?.submissionCalendar;
    if (!raw) return [];

    const parsed: Record<string, number> = JSON.parse(raw);

    // Build last 365 days mapped to counts
    const byDate = new Map<string, number>();
    for (const [ts, count] of Object.entries(parsed)) {
      const dateStr = new Date(Number(ts) * 1000).toISOString().slice(0, 10);
      byDate.set(dateStr, (byDate.get(dateStr) ?? 0) + count);
    }

    const days: HeatmapDay[] = [];
    const today = new Date();
    for (let i = 364; i >= 0; i--) {
      const d = new Date(today);
      d.setUTCDate(today.getUTCDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const count = byDate.get(dateStr) ?? 0;
      days.push({ date: dateStr, count, level: getLevel(count) });
    }
    return days;
  } catch {
    return [];
  }
}

export async function GET() {
  const [github, leetcode] = await Promise.all([
    fetchGitHub(SITE_CONFIG.githubUsername),
    fetchLeetCode(SITE_CONFIG.leetcodeUsername),
  ]);

  return NextResponse.json({
    github,
    leetcode,
    handles: {
      github: SITE_CONFIG.githubUsername,
      leetcode: SITE_CONFIG.leetcodeUsername,
    },
  });
}