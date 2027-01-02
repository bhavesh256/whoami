import { Experience } from "@/components/Experience";
import { SITE_CONFIG } from "@/data/portfolio";

export const metadata = {
  title: `Experience — ${SITE_CONFIG.name}`,
  description: "Open-source contributions, ambassadorships, and research.",
};

export default function ExperiencePage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] w-full bg-[#050505] pt-8">
      <Experience />
    </main>
  );
}
