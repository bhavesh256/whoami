"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/data/portfolio";

export function FeaturedProjects() {
  const featured = PROJECTS.filter((p) => p.featured);

  const gridClass =
    featured.length === 1
      ? "grid grid-cols-1"
      : featured.length === 2
        ? "grid grid-cols-1 gap-4 md:grid-cols-2"
        : "grid grid-cols-1 gap-4 md:grid-cols-3";

  return (
    <section className="w-full px-6 py-24 sm:px-10 lg:px-16 xl:px-20"> 
      {/* Section header */}
      <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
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
          className="group inline-flex items-center gap-1.5 text-sm text-zinc-400 transition hover:text-emerald-400"
        >
          View all projects
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* Adaptive grid (1, 2, or 3 columns) */}
      <div className={gridClass}>
        {featured.map((project, idx) => (
          <motion.div
            key={project.slug}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: idx * 0.08, ease: "easeOut" }}
          >
            <Link
              href={`/projects/${project.slug}`}
              className="group flex h-full flex-col justify-between rounded-xl border border-zinc-800/80 bg-[#0b0b0b] p-6 transition duration-300 hover:border-zinc-600 hover:bg-[#101010]"
            >
              <div>
                <div className="mb-8 flex items-center justify-between">
                  <span className="font-mono text-xs text-zinc-500">
                    0{idx + 1} / {project.year}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-zinc-600 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-400" />
                </div>

                <h3 className="text-xl font-medium tracking-tight text-zinc-100 transition group-hover:text-white">
                  {project.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                  {project.tagline}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                {project.tech.map((item) => (
                  <span
                    key={item}
                    className="rounded-md border border-zinc-800 bg-zinc-900/60 px-2.5 py-1 font-mono text-[11px] text-zinc-400"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}