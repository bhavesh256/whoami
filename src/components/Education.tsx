"use client";

import { motion } from "framer-motion";
import { EDUCATION } from "@/data/portfolio";

export function Education() {
    return (
        <section
            id="education"
            className="w-full bg-[#050505] px-6 py-16 sm:px-10 sm:py-20 lg:px-16 xl:px-20"
        >
            <h2 className="mb-8 text-3xl font-medium tracking-tight text-[#ecece4] sm:text-4xl">
                Education
            </h2>

            <div className="divide-y divide-zinc-800/70 border-y border-zinc-800/70">
                {EDUCATION.map((item, idx) => (
                    <motion.div
                        key={`${item.institution}-${idx}`}
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.4, delay: idx * 0.05, ease: "easeOut" }}
                        className="flex flex-col gap-4 py-6 sm:flex-row sm:items-start sm:justify-between"
                    >
                        <div className="flex items-start gap-4">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full">
                                {item.logo ? (
                                    <img
                                        src={item.logo}
                                        alt={`${item.institution} logo`}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center rounded-full border border-zinc-800/90 bg-[#0d0d0d]">
                                        <span className="font-mono text-sm font-medium text-emerald-400">
                                            {item.institution.charAt(0)}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div>
                                <h3 className="text-base font-medium text-zinc-100">
                                    {item.institution}
                                </h3>
                                <p className="mt-0.5 text-sm text-zinc-400">{item.degree}</p>
                                {item.details && (
                                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-500">
                                        {item.details}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex shrink-0 flex-col gap-1 sm:items-end sm:text-right">
                            {item.location && (
                                <span className="text-sm text-zinc-300">{item.location}</span>
                            )}
                            <span className="font-mono text-xs text-zinc-500">
                                {item.period}
                            </span>
                        </div>
                    </motion.div>
                ))}
            </div>
        </section>
    );
}