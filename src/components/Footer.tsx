import { SITE_CONFIG } from "@/data/portfolio";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-white/[0.06] bg-[#050505] px-6 py-10 sm:px-10 lg:px-16 xl:px-20">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p className="font-mono text-xs text-zinc-500">
          © {year} {SITE_CONFIG.name}
        </p>
      </div>
    </footer>
  );
}   