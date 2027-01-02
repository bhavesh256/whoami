"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  MotionValue,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

export interface DockItem {
  title: string;
  icon: React.ReactNode;
  href: string;
}

export function FloatingDock({
  items,
  label,
  className = "",
}: {
  items: DockItem[];
  label?: string;
  className?: string;
}) {
  const mouseX = useMotionValue(Infinity);

  return (
    <motion.div
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className={`inline-flex h-[56px] items-end gap-2.5 rounded-2xl border border-zinc-800/80 bg-[#0b0b0b]/90 px-3 pb-[6px] backdrop-blur-md ${className}`}
    >
      {label && (
        <div className="flex h-[44px] items-center gap-3 pl-1 pr-0.5">
          <span className="select-none font-mono text-xs font-medium uppercase tracking-widest text-zinc-200">
            {label}
          </span>
          <span className="h-5 w-px bg-zinc-700/80" aria-hidden="true" />
        </div>
      )}

      {items.map((item) => (
        <IconContainer mouseX={mouseX} key={item.title} {...item} />
      ))}
    </motion.div>
  );
}

function IconContainer({
  mouseX,
  title,
  icon,
  href,
}: DockItem & { mouseX: MotionValue<number> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const sizeSync = useTransform(distance, [-140, 0, 140], [44, 64, 44]);
  const iconSizeSync = useTransform(distance, [-140, 0, 140], [22, 32, 22]);

  const size = useSpring(sizeSync, { mass: 0.1, stiffness: 150, damping: 12 });
  const iconSize = useSpring(iconSizeSync, {
    mass: 0.1,
    stiffness: 150,
    damping: 12,
  });

  const isExternal = href.startsWith("http");

  return (
    <a
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noreferrer" : undefined}
      aria-label={title}
    >
      <motion.div
        ref={ref}
        style={{ width: size, height: size }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative flex aspect-square items-center justify-center rounded-full border border-zinc-800/90 bg-zinc-900/90 text-zinc-400 transition-colors hover:border-zinc-600 hover:bg-zinc-800 hover:text-[#ecece4]"
      >
        <AnimatePresence>
          {hovered && (
            <motion.span
              initial={{ opacity: 0, y: 6, x: "-50%" }}
              animate={{ opacity: 1, y: 0, x: "-50%" }}
              exit={{ opacity: 0, y: 4, x: "-50%" }}
              className="pointer-events-none absolute -top-10 left-1/2 w-fit whitespace-nowrap rounded-md border border-zinc-800 bg-[#0d0d0d] px-2.5 py-1 font-mono text-[11px] text-[#ecece4]"
            >
              {title}
            </motion.span>
          )}
        </AnimatePresence>

        <motion.div
          style={{ width: iconSize, height: iconSize }}
          className="flex items-center justify-center"
        >
          {icon}
        </motion.div>
      </motion.div>
    </a>
  );
}
