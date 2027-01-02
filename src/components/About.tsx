"use client";

import { useEffect, useState } from "react";
import { Press_Start_2P } from "next/font/google";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Shuffle from "./Shuffle";
import { SITE_CONFIG } from "@/data/portfolio";

const pressStart2P = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const GREETINGS = [
  "Hello",
  "नमस्ते",
  "पैलाग",
  "Merhaba",
  "こんにちは",
  "Sawubona",
  "Hola",
  "নমস্কার",
  "Aloha",
  "Ciao",
  "வணக்கம்",
  "안녕하세요",
  "Привет",
  "કેમ છો",
  "مرحبا",
  "Bonjour",
  "నమస్కారం",
  "Hallo",
  "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ",
  "Xin chào",
  "Olá",
  "你好",
  "Szia",
  "नमस्कार",
  "Cześć",
  "Bună",
  "Halo",
  "Hei",
];

const [firstName, ...restName] = SITE_CONFIG.name.split(" ");
const lastName = restName.join(" ");

export function About() {
  const [index, setIndex] = useState(0);
  const [time, setTime] = useState("");

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % GREETINGS.length);
    }, 2000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const update = () => {
      setTime(
        new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date()),
      );
    };
    update();
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      id="about"
      className="flex min-h-svh w-full flex-col justify-between bg-bg px-6 pb-10 pt-24 text-fg sm:px-10 sm:pb-14 sm:pt-28 lg:px-14"
    >
      {/* Top: Identity */}
      <div className="flex flex-col items-start select-none">
        <div
          aria-live="polite"
          className="mb-4 h-[1.4em] overflow-hidden text-[clamp(0.95rem,1.8vw,1.5rem)]"
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={GREETINGS[index]}
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              className="block font-mono leading-[1.3] tracking-wide text-emerald-400"
            >
              {GREETINGS[index]},
            </motion.span>
          </AnimatePresence>
        </div>

        <h1
          className={`${pressStart2P.className} flex flex-col gap-2 text-[clamp(1.65rem,4.4vw,4.1rem)] uppercase leading-[1.18] tracking-[0.03em] text-fg sm:gap-3`}
        >
          <span className="block">
            <Shuffle
              text={firstName}
              effect="slide"
              shuffleDirection="right"
              duration={0.35}
              animationMode="evenodd"
              shuffleTimes={1}
              ease="power3.out"
              stagger={0.03}
              threshold={0.1}
              triggerOnce={true}
              triggerOnHover
              hoverRadius={0}
              motionBlur={false}
              respectReducedMotion={true}
              maxDelay={0}
              scrambleCharset=""
              loop={false}
              loopDelay={0}
            />
          </span>
          {lastName && (
            <span className="block">
              <Shuffle
                text={lastName}
                effect="slide"
                shuffleDirection="right"
                duration={0.35}
                animationMode="evenodd"
                shuffleTimes={1}
                ease="power3.out"
                stagger={0.03}
                threshold={0.1}
                triggerOnce={true}
                triggerOnHover
                hoverRadius={0}
                motionBlur={false}
                respectReducedMotion={true}
                maxDelay={0}
                scrambleCharset=""
                loop={false}
                loopDelay={0}
              />
            </span>
          )}
        </h1>
      </div>

      {/* Bottom: Quiet editorial split */}
      <div className="mt-16 grid grid-cols-1 gap-8 border-t border-border pt-6 md:grid-cols-12 md:items-end">
        <p className="max-w-lg text-sm leading-relaxed text-zinc-300 sm:text-base md:col-span-6">
          {SITE_CONFIG.tagline}
        </p>
      </div>
    </section>
  );
}
