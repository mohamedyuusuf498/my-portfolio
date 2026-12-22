export interface Project {
  title: string;
  description: string;
  tech: string[];
  githubUrl: string;
  liveUrl: string;
}

// Placeholder project data — swap these three entries out with real projects
// (title, description, tech stack, and links) once they're ready to show.
export const PROJECTS: Project[] = [
  {
    title: "Project Title",
    description:
      "A short placeholder description of what this project does and the problem it solves.",
    tech: ["React", "TypeScript", "Node.js"],
    githubUrl: "#",
    liveUrl: "#",
  },
  {
    title: "Project Title",
    description:
      "A short placeholder description of what this project does and the problem it solves.",
    tech: ["Python", "TensorFlow", "FastAPI"],
    githubUrl: "#",
    liveUrl: "#",
  },
  {
    title: "Project Title",
    description:
      "A short placeholder description of what this project does and the problem it solves.",
    tech: ["Next.js", "Tailwind CSS", "PostgreSQL"],
    githubUrl: "#",
    liveUrl: "#",
  },
];
