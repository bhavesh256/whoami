import { Hero } from "@/components/Hero";
import { FeaturedProjects } from "@/components/FeaturedProjects";
import { Experience } from "@/components/Experience";
import { ActivityHeatmaps } from "@/components/ActivityHeatmaps";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <main className="w-full">
      <Hero />
      <ActivityHeatmaps />
      <Experience compact />  
      <FeaturedProjects />
      <Footer />
    </main>
  );
}