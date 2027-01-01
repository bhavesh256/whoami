"use client";

import { motion } from "framer-motion";
import { EXPERIENCE } from "@/data/portfolio";

export function Experience({ compact = false }: { compact?: boolean }) {
  return (
    <section
      id="experience"
      className="w-full bg-[#050505] px-6 py-16 sm:px-10 sm:py-20 lg:px-16 xl:px-20"
    >
      {/* Section header */}
      <div className="mb-12">
        <p className="mb-2 font-mono text-xs uppercase tracking-widest text-zinc-500">
          Timeline
        </p>
        <h2 className="text-3xl font-medium tracking-tight text-zinc-100 sm:text-4xl">
          Experience
        </h2>
      </div>

      {/* Experience list */}
      <div className="divide-y divide-zinc-800/70">
        {EXPERIENCE.map((item, idx) => (
          <motion.div
            key={`${item.period}-${item.title}`}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4, delay: idx * 0.08, ease: "easeOut" }}
            className="group flex flex-col justify-between gap-4 py-6 transition-colors sm:flex-row sm:items-center sm:gap-6"
          >
            {/* Left: Org Logo + Title & Org */}
            <div className="flex items-start gap-4 sm:items-center">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-800/90 bg-[#0d0d0d] transition-colors group-hover:border-emerald-500/40">
                {item.logo ? (
                  <img
                    src={item.logo}
                    alt={`${item.org} logo`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-mono text-sm font-medium text-emerald-400">
                    {item.org.charAt(0)}
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <h3 className="text-base font-medium tracking-tight text-zinc-100 transition-colors group-hover:text-white sm:text-lg">
                  {item.title}
                </h3>
                <p className="mt-0.5 font-mono text-xs text-zinc-500">
                  {item.org}
                </p>

                {!compact && (
                  <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-zinc-400">
                    {item.details}
                  </p>
                )}
              </div>
            </div>

            {/* Right: Start – End Duration */}
            <span className="shrink-0 pl-[60px] font-mono text-xs tracking-wide text-emerald-400 sm:pl-0 sm:text-right">
              {item.period}
            </span>
          </motion.div>
        ))}
      </div>
    </section>
  );
}