"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Folder from "./Folder";
import { PROJECTS } from "@/data/portfolio";

export function FolderSection() {
  const featured = PROJECTS.filter((p) => p.featured).slice(0, 4);

  const items = featured.map((project) => ({
    title: project.title,
    subtitle: project.year,
    description: project.tagline,
    tech: project.tech,
    repoUrl: project.repoUrl,
    href: `/projects/${project.slug}`,
    ...(project.image ? { image: project.image } : {}),
  }));

  return (
    <section className="w-full bg-[#050505] px-6 py-16 sm:px-10 sm:py-20 lg:px-16 xl:px-20">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 font-mono text-xs uppercase tracking-widest text-zinc-500">
            Selected Work
          </p>
          <h2 className="text-3xl font-medium tracking-tight text-zinc-100 sm:text-4xl">
            Projects
          </h2>
        </div>

        <Link
          href="/projects"
          className="group inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-[#111111] px-4 py-2 font-mono text-xs text-zinc-300 transition hover:border-zinc-600 hover:text-white"
        >
          All projects
          <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-400" />
        </Link>
      </div>

      <div className="flex w-full items-center justify-center overflow-x-clip pb-6">
        <Folder
          label="Featured"
          items={items}
          color="#10b981"
          paperColor="#141414"
        />
      </div>
    </section>
  );
}