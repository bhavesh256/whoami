import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/data/portfolio";

export async function GET() {
  const username = SITE_CONFIG.githubUsername;

  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${username}?y=last`,
      {
        next: { revalidate: 3600 }, // cache for 1 hour
      },
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: "GitHub API failed" },
        { status: res.status },
      );
    }

    const data = await res.json();
    return NextResponse.json({ contributions: data?.contributions ?? [] });
  } catch {
    return NextResponse.json(
      { error: "Unable to fetch GitHub contributions" },
      { status: 500 },
    );
  }
}
