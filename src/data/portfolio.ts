export interface Project {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  tech: string[];
  year: string;
  featured: boolean;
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
    slug: "medizin",
    title: "MediZin",
    tagline: "Hackathon project built with Team Vital Bytes at Infinity Hacks 2026.",
    description:
      "A streamlined healthcare utility designed during Infinity Hacks 2026 to make medical workflows faster and more accessible.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS"],
    year: "2026",
    featured: true,
    highlights: [
      "Built collaboratively under hackathon constraints with Team Vital Bytes.",
      "Focused on clean UX and rapid information access.",
    ],
  },
  {
    slug: "linkit",
    title: "Linkit",
    tagline: "Fast web app hosted on Render for organizing and sharing links.",
    description:
      "A lightweight link management web application engineered for speed, simplicity, and clean deployment.",
    tech: ["React", "Node.js", "Render"],
    year: "2026",
    featured: true,
    highlights: [
      "Deployed and maintained continuously on Render.",
      "Minimal interface optimized for quick access.",
    ],
  },
  {
    slug: "dragnum",
    title: "DragNum",
    tagline: "Interactive web app hosted on Render.",
    description:
      "A responsive browser-based interactive experience focused on smooth UI feedback and direct manipulation.",
    tech: ["JavaScript", "CSS", "Render"],
    year: "2026",
    featured: true,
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