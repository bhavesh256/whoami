import { SITE_CONFIG } from "@/data/portfolio";
import { motion } from "framer-motion";
import { HeroSocialDock } from "./HeroSocialDock";

export function Footer() {
  return (
    <footer className="w-full border-t border-zinc-800/70 bg-[#050505] px-6 py-8 sm:px-10 lg:px-16 xl:px-20">
      <div className="flex flex-col items-start justify-between gap-2 font-mono text-xs text-zinc-500 sm:flex-row sm:items-center">
        <p>
          <p>
            © 2027 {SITE_CONFIG.name}
          </p>
        </p>

        <HeroSocialDock />
      </div>
    </footer>
  );
}