"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Globe } from "lucide-react";
import FlipCard from "./FlipCard";

export interface FolderItem {
  title: string;
  subtitle?: string;
  description?: string;
  tech?: string[];
  image?: string;
  repoUrl?: string;
  liveUrl?: string;
  href?: string;
}

interface FolderProps {
  label?: string;
  items: FolderItem[];
  color?: string;
  paperColor?: string;
  onItemClick?: (item: FolderItem, index: number) => void;
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.69-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function getFanTransform(index: number, total: number, isOpen: boolean) {
  if (!isOpen) {
    const offset = (index - (total - 1) / 2) * 22;
    const rotate = (index - (total - 1) / 2) * 5;
    return {
      x: offset,
      y: -18 - index * 5,
      rotate,
      scale: 0.78,
    };
  }

  const spread = total === 1 ? 0 : total === 2 ? 250 : total === 3 ? 255 : 225;
  const center = (total - 1) / 2;
  const rel = index - center;

  return {
    x: rel * spread,
    y: -300 + Math.abs(rel) * 18,
    rotate: rel * 5,
    scale: 1,
  };
}

export default function Folder({
  label = "Projects",
  items,
  color = "#10b981",
  paperColor = "#141414",
}: FolderProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      initial={false}
      animate={{ paddingTop: isOpen ? 360 : 32 }}
      transition={{ type: "spring", stiffness: 230, damping: 24 }}
      className="flex flex-col items-center gap-7 select-none"
    >
      {/* Interactive folder stage */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-label={isOpen ? `Close ${label} folder` : `Open ${label} folder`}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen((prev) => !prev);
          }
        }}
        className="group relative flex h-[275px] w-[320px] cursor-pointer items-end justify-center focus:outline-none sm:w-[350px]"
      >
        {/* Back plate + tab */}
        <div
          className="absolute inset-x-0 bottom-0 h-[245px] rounded-[24px] border transition-colors duration-300"
          style={{
            borderColor: `color-mix(in srgb, ${color} 28%, #27272a)`,
            background: `linear-gradient(180deg, color-mix(in srgb, ${color} 20%, #141414) 0%, #0b0b0b 100%)`,
          }}
        >
          <div
            className="absolute -top-[22px] left-5 h-[24px] w-[118px] rounded-t-2xl border-x border-t"
            style={{
              borderColor: `color-mix(in srgb, ${color} 28%, #27272a)`,
              backgroundColor: `color-mix(in srgb, ${color} 22%, #141414)`,
            }}
          />
        </div>

        {/* Project FlipCards */}
        {items.map((item, idx) => {
          const target = getFanTransform(idx, items.length, isOpen);

          const frontFace = (
            <div className="flex h-full w-full flex-col justify-between rounded-[20px] border border-zinc-800/80 p-2">
              <div className="relative h-[202px] w-full overflow-hidden rounded-[14px] bg-[#0b0b0b]">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.18),transparent_65%)]">
                    <span className="font-mono text-base text-zinc-500">
                      {item.title.toLowerCase()}
                      <span className="text-emerald-400">.</span>
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 px-2 pb-1.5 pt-2.5">
                <div className="min-w-0 text-left">
                  <p className="truncate text-base font-medium text-zinc-100">
                    {item.title}
                  </p>
                  {item.subtitle && (
                    <p className="truncate font-mono text-[11px] text-zinc-500">
                      {item.subtitle}
                    </p>
                  )}
                </div>

                {item.repoUrl ? (
                  <a
                    href={item.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${item.title} on GitHub`}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
                  >
                    <GitHubIcon className="h-4 w-4" />
                  </a>
                ) : (
                  <GitHubIcon className="h-4 w-4 shrink-0 text-zinc-600" />
                )}
              </div>
            </div>
          );

          const backFace = (
            <div className="flex h-full w-full flex-col justify-between rounded-[20px] border border-emerald-500/30 p-5 text-left">
              <div className="min-h-0">
                {/* Top row: Year on left, Web (if deployed) + GitHub icons on right */}
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                    {item.subtitle ?? "Project"}
                  </p>

                  <div className="flex items-center gap-1.5">
                    {item.liveUrl && (
                      <a
                        href={item.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open live site for ${item.title}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-zinc-300 transition hover:border-emerald-500/60 hover:text-emerald-400"
                      >
                        <Globe className="h-3.5 w-3.5" />
                      </a>
                    )}

                    {item.repoUrl && (
                      <a
                        href={item.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${item.title} GitHub repository`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-zinc-300 transition hover:border-zinc-600 hover:text-white"
                      >
                        <GitHubIcon className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Title & Description */}
                <h3 className="mt-2 truncate text-lg font-semibold text-zinc-100">
                  {item.title}
                </h3>
                <p className="mt-2.5 line-clamp-5 text-xs leading-relaxed text-zinc-400">
                  {item.description ?? "No description added yet."}
                </p>
              </div>

              {/* Bottom row: Tech stack tags */}
              {item.tech && item.tech.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-3">
                  {item.tech.slice(0, 3).map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-zinc-800 bg-zinc-900/80 px-2 py-0.5 font-mono text-[10px] text-zinc-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );

          return (
            <motion.div
              key={`${item.title}-${idx}`}
              animate={target}
              whileHover={
                isOpen
                  ? {
                      y: target.y - 16,
                      zIndex: 40,
                    }
                  : undefined
              }
              transition={{
                type: "spring",
                stiffness: 230,
                damping: 22,
              }}
              onClick={(e) => {
                if (isOpen) e.stopPropagation();
              }}
              style={{ zIndex: isOpen ? 20 + idx : 5 + idx }}
              className={`absolute bottom-5 ${
                isOpen ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              <FlipCard
                key={isOpen ? "open" : "closed"}
                front={frontFace}
                back={backFace}
                axis="y"
                flipOnClick={isOpen}
                tilt={isOpen}
                tiltMax={10}
                glare={isOpen}
                glareOpacity={0.16}
                hoverScale={isOpen ? 1.03 : 1}
                perspective={1000}
                stiffness={200}
                damping={22}
                width={236}
                height={290}
                radius={20}
                background={paperColor}
                color="#f5f5f5"
                shadow
                shadowColor="#000000"
                shadowOpacity={0.55}
              />
            </motion.div>
          );
        })}

        {/* Front flap */}
        <motion.div
          animate={{
            rotateX: isOpen ? -28 : 0,
            y: isOpen ? 8 : 0,
          }}
          whileHover={!isOpen ? { rotateX: -12, y: 2 } : undefined}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          style={{
            transformOrigin: "bottom center",
            transformPerspective: 900,
            borderColor: `color-mix(in srgb, ${color} 35%, #27272a)`,
            background: `linear-gradient(160deg, color-mix(in srgb, ${color} 26%, #18181b) 0%, color-mix(in srgb, ${color} 10%, #0d0d0d) 100%)`,
          }}
          className="relative z-30 flex h-[215px] w-full flex-col justify-between rounded-[24px] border p-5 shadow-[0_22px_50px_rgba(0,0,0,0.7)] backdrop-blur-md"
        >
          <div className="flex items-center justify-between">
            <span
              className="h-2.5 w-2.5 rounded-full shadow-[0_0_12px_currentColor]"
              style={{ backgroundColor: color, color }}
            />
            <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-300/75">
              {items.length} {items.length === 1 ? "item" : "items"}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-lg font-medium tracking-tight text-zinc-100">
              {label}
            </span>
            <span className="font-mono text-xs text-zinc-300/70">
              {isOpen ? "Close" : "Open"}
            </span>
          </div>
        </motion.div>
      </div>

      <p className="font-mono text-xs text-zinc-500">
        {isOpen
          ? "Click a card to flip for description · Top icons for links"
          : "Click the folder to view featured projects"}
      </p>
    </motion.div>
  );
}