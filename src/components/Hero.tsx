"use client";

import { motion } from "framer-motion";
import { HeroSocialDock } from "@/components/HeroSocialDock";

export function Hero() {
  return (
    <section className="flex min-h-[calc(100svh-3.5rem)] w-full flex-col justify-end bg-[#050505] px-6 pb-8 sm:px-10 sm:pb-10 lg:px-16 xl:px-20">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-start"
      >
        <p className="mb-2 origin-left -rotate-3 pl-1 font-serif text-xl italic tracking-wide text-zinc-400 sm:mb-3 sm:text-2xl lg:text-3xl">
          Portfolio of
        </p>

        <h1 className="select-none text-[clamp(3rem,10vw,9.5rem)] font-medium leading-[0.88] tracking-[-0.045em] text-[#ecece4]">
          Bhavesh Upadhyay
        </h1>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="mt-10 flex w-full justify-center sm:mt-14"
      >
        <HeroSocialDock />
      </motion.div>
    </section>
  );
}