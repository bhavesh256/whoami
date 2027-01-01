import Image from "next/image";
import { Hero } from "@/components/Hero";
import { FeaturedProjects } from "@/components/FeaturedProjects";
import { ActivityHeatmaps } from "@/components/ActivityHeatmaps";

export default function HomePage() {
  return (
    <main className="w-full">
      <Hero />
      <ActivityHeatmaps />
    </main>
  );
}