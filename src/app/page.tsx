import { Hero } from "@/components/Hero";
import { FeaturedProjects } from "@/components/FeaturedProjects";
import { Experience } from "@/components/Experience";
import { ActivityHeatmaps } from "@/components/ActivityHeatmaps";
import { Footer } from "@/components/Footer";
import { Education } from "@/components/Education";

export default function HomePage() {
  return (
    <main className="w-full">
      <Hero />
      <ActivityHeatmaps />
      <Education />
      <Experience compact />  
      <FeaturedProjects />
      <Footer />
    </main>
  );
}