import { Hero } from "@/components/Hero";
import { FeaturedProjects } from "@/components/FeaturedProjects";
import { Experience } from "@/components/Experience";
import { ActivityHeatmaps } from "@/components/ActivityHeatmaps";
import { Footer } from "@/components/Footer";
import { Education } from "@/components/Education";
import { WakeWave } from "@/components/WakeWave";
import { TextHoverEffect } from "@/components/ui/text-hover-effect";

export default function HomePage() {
  return (
    <main className="relative w-full bg-[#050505]">
        <Hero />
        <WakeWave
        height={76}
        restHeight={1}
        gap={6}
        reach={10}
        fillColor="#f5f5f5"
        trackColor="#27272a"
      />
        <ActivityHeatmaps />
        <Education />
        <Experience compact />
        <FeaturedProjects />
        <Footer />
        
      </main>
  );
}