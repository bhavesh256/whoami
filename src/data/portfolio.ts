export interface Project {
  slug: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  tech: string[];
  year: string;
  featured: boolean;
  image?: string; // e.g. "/projects/flint.png" inside public/projects/
  liveUrl?: string;
  repoUrl?: string;
  highlights: string[];
}

export const SITE_CONFIG = {
  name: "Bhavesh Upadhyay",
  tagline:
    "Building clean full-stack systems, open-source tools, and AI-driven applications with minimal overhead.",
  email: "you@example.com",
  githubUsername: "bhavesh256",
  leetcodeUsername: "bhavesh256",
  socials: {
    github: "https://github.com/bhavesh256",
    linkedin: "https://linkedin.com/in/bhaveshupadhyay256",
    codeforces: "https://codeforces.com/",
    leetcode: "https://leetcode.com/u/bhavesh256/",
  },
};

export const PROJECTS: Project[] = [
  {
    slug: "flint",
    title: "Flint",
    category: "Open Source · Tooling",
    tagline: "Lightweight, fast developer utility built for clean workflows.",
    description:
      "A minimal, performance-focused tool built from the ground up with clean architecture and zero bloat.",
    tech: ["Go"],
    year: "2026",
    featured: true,
    // image: "/projects/flint.png",
    // liveUrl: "https://your-linkit-url.onrender.com",
    repoUrl: "https://github.com/bhavesh256/flint",
    highlights: [
      "Designed for speed, simplicity, and low resource overhead.",
      "Open-source codebase hosted on GitHub.",
    ],
  },
  {
    slug: "medizin",
    title: "MediZin",
    category: "Infinity Hacks 2026",
    tagline:
      "Hackathon project built with Team Vital Bytes at Infinity Hacks 2026.",
    description:
      "A streamlined healthcare utility designed during Infinity Hacks 2026 to make medical workflows faster and more accessible.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS"],
    year: "2026",
    featured: true,
    // image: "/projects/medizin.png",
    repoUrl: "https://github.com/bhavesh256",
    highlights: [
      "Built collaboratively under hackathon constraints with Team Vital Bytes.",
      "Focused on clean UX and rapid information access.",
    ],
  },
  {
    slug: "linkit",
    title: "Linkit",
    category: "Web App · Render",
    tagline: "Fast web app hosted on Render for organizing and sharing links.",
    description:
      "A lightweight link management web application engineered for speed, simplicity, and clean deployment.",
    tech: ["React", "Node.js"],
    year: "2026",
    featured: true,
    // image: "/projects/linkit.png",
    repoUrl: "https://github.com/bhavesh256",
    highlights: [
      "Deployed and maintained continuously on Render.",
      "Minimal interface optimized for quick access.",
    ],
  },
  {
    slug: "dragnum",
    title: "DragNum",
    category: "Interactive · Web",
    tagline: "Interactive web app hosted on Render.",
    description:
      "A responsive browser-based interactive experience focused on smooth UI feedback and direct manipulation.",
    tech: ["JavaScript", "CSS", "Render"],
    year: "2026",
    featured: false, // flip to true to show 4 cards on the home screen
    // image: "/projects/dragnum.png",
    repoUrl: "https://github.com/bhavesh256",
    highlights: [
      "Clean, responsive state handling across interactions.",
      "Live production deployment on Render.",
    ],
  },
];

export const EXPERIENCE = [
  {
    period: "2026",
    title: "Contributor & Ambassador — GSSoC 2026",
    org: "GirlScript Summer of Code",
    details:
      "Contributed across the AI/Agents and Open Source tracks and earned milestone badges.",
  },
  {
    period: "2026",
    title: "Selected Contributor — SSOC Season 5",
    org: "Social Summer of Code",
    details: "Contributed to open-source repositories during Season 5.",
  },
  {
    period: "Research",
    title: "Artificial Intelligence-Driven Cloudburst Management",
    org: "Co-Author (International Journal of Climatology / Wiley)",
    details:
      "Co-authored research exploring AI approaches for cloudburst detection and management.",
  },
];