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
                <h2 className="text-3xl font-medium tracking-tight text-zinc-100 sm:text-4xl">
                    Experience & Roles
                </h2>
            </div>

            {/* Experience list */}
            <div className="divide-y divide-zinc-800/70 border-y border-zinc-800/70">
                {EXPERIENCE.map((item, idx) => (
                    <motion.div
                        key={`${item.title}-${idx}`}
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.4, delay: idx * 0.05, ease: "easeOut" }}
                        className="flex flex-col gap-4 py-6 sm:flex-row sm:items-start sm:justify-between"
                    >
                        {/* Left: Org Logo + Title & Org */}
                        <div className="flex items-start gap-4 sm:items-center">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl">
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