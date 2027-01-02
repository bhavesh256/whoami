import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/data/portfolio";

export async function GET() {
  const username = SITE_CONFIG.leetcodeUsername;

  const query = `
    query userProfileCalendar($username: String!) {
      matchedUser(username: $username) {
        userCalendar {
          submissionCalendar
          totalActiveDays
          streak
        }
      }
    }
  `;

  try {
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Referer: `https://leetcode.com/u/${username}/`,
      },
      body: JSON.stringify({ query, variables: { username } }),
      next: { revalidate: 3600 }, // cache for 1 hour
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "LeetCode API failed" },
        { status: res.status },
      );
    }

    const json = await res.json();
    const rawCalendar =
      json?.data?.matchedUser?.userCalendar?.submissionCalendar;

    if (!rawCalendar) {
      return NextResponse.json({ submissionCalendar: {} });
    }

    const submissionCalendar =
      typeof rawCalendar === "string" ? JSON.parse(rawCalendar) : rawCalendar;

    return NextResponse.json({ submissionCalendar });
  } catch {
    return NextResponse.json(
      { error: "Unable to fetch LeetCode calendar" },
      { status: 500 },
    );
  }
}
