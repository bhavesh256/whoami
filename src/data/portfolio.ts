export interface Project {
  slug: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  tech: string[];
  year: string;
  featured: boolean;
  image?: string;
  liveUrl?: string;
  repoUrl?: string;
  highlights: string[];
}

export interface ExperienceItem {
  period: string;
  title: string;
  org: string;
  logo?: string;
  details: string;
}

export interface Publication {
  year: string;
  title: string;
  venue: string;
  role: string;
  details: string;
  url?: string;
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
    tech: ["Go", "CLI", "Systems"],
    year: "2026",
    featured: true,
    // image: "/projects/flint.png",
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
    tech: ["React", "Node.js", "Render"],
    year: "2026",
    featured: true,
    // image: "/projects/linkit.png",
    // liveUrl: "https://your-linkit-url.onrender.com",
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
    featured: false,
    // image: "/projects/dragnum.png",
    // liveUrl: "https://your-dragnum-url.onrender.com",
    repoUrl: "https://github.com/bhavesh256",
    highlights: [
      "Clean, responsive state handling across interactions.",
      "Live production deployment on Render.",
    ],
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    period: "May 2026 – Aug 2026",
    title: "Contributor & Ambassador — GSSoC 2026",
    org: "GirlScript Summer of Code",
    logo: "/orgs/gssoc.png",
    details:
      "Contributed across the AI/Agents and Open Source tracks and earned milestone badges.",
  },
];

export interface SocietyItem {
  name: string;
  role: string;
  org: string;
  period: string;
  logo?: string;
  details: string;
}

export const SOCIETIES: SocietyItem[] = [
  {
    name: "TEAM SPANDAN",
    role: "Participant — Spandan Hunt",
    org: "Vivekananda Institute of Professional Studies-Technical Campus (VIPS-TC)",
    period: "VIPS-TC",
    details: "Participated in the Spandan Hunt event organized by TEAM SPANDAN.",
  },
];

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  location?: string;
  logo?: string;
  details?: string;
}

export const EDUCATION: EducationItem[] = [
  {
    institution: "Guru Gobind Singh Indraprastha University",
    degree: "Bachelor of Technology in Artificial Intelligence & Machine Learning",
    period: "2025 – 2029",
    location: "Delhi, India",
    logo: "/orgs/ipu.png",
    details:
      "CGPA: 9.39/10",
  },
  {
    institution: "Vishwa Bharti Public School",
    degree: "All India Senior School Certificate Examination",
    period: "",
    location: "Delhi, India",
    logo: "/orgs/vbps.png",
    details:
      "",
  },
];