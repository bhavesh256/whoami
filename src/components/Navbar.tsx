"use client";

import { useEffect, useState } from "react";

export function Navbar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 80);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-14 border-b border-white/10 bg-[#050505]/40 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl backdrop-saturate-150 transition-[transform,opacity] duration-300 ${
        visible
          ? "translate-y-0 opacity-100"
          : "-translate-y-full pointer-events-none opacity-0"
      }`}
    >
      <nav className="mx-auto flex h-full w-full items-center justify-between px-6 sm:px-10 lg:px-14">
        <a
          href="#hero"
          className="text-base font-medium tracking-tight text-[#ecece4]"
        >
          bhavesh<span className="text-emerald-400">.</span>
        </a>

        <div className="flex items-center gap-6 text-sm text-zinc-300">
          <a href="#hero" className="transition hover:text-[#ecece4]">
            Home
          </a>
          <a href="#projects" className="transition hover:text-[#ecece4]">
            Projects
          </a>
          <a href="#experience" className="transition hover:text-[#ecece4]">
            Experience
          </a>
        </div>
      </nav>
    </header>
  );
}