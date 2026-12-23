export interface Project {
  title: string;
  description: string;
  tech: string[];
  /** Leave out when the code isn't on GitHub; the GitHub icon is hidden without it. */
  githubUrl?: string;
  /** Screenshot under public/, shown at the top of the card. */
  image?: string;
  /** Leave out until the project is deployed; the live-demo icon is hidden without it. */
  liveUrl?: string;
}

export const PROJECTS: Project[] = [
  {
    title: "Promotex",
    description:
      "A full-stack marketplace connecting businesses, influencers and customers, with referral commissions, escrow-backed collab deals, multi-vendor checkout and live delivery tracking on a map. It has six role-based dashboards, for business, influencer, customer, delivery partner, courier company and admin.",
    tech: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Tailwind CSS", "Leaflet"],
    githubUrl: "https://github.com/mohamedyuusuf498/Promotex",
    image: "/images/projects/promotex.webp",
  },
  {
    title: "CampusCare AI",
    description:
      "A smart campus issue-reporting system. Students and staff report problems with a photo and location, AI reads the report and routes it to the right department, and technicians track each fix through to resolution. It also detects duplicate reports, sets priority by safety risk and predicts recurring hotspots.",
    tech: ["Next.js", "React", "Claude API", "Tailwind CSS"],
    githubUrl: "https://github.com/mohamedyuusuf498/CampusCare-AI",
    image: "/images/projects/campuscare-ai.webp",
  },
  {
    title: "UGS Grand Tournament",
    description:
      "A registration platform for a university futsal and badminton tournament. Teams sign up online, admins review and approve entries from a dashboard, and confirmation emails go out automatically.",
    tech: ["Next.js", "TypeScript", "Supabase", "Resend", "Tailwind CSS"],
    githubUrl: "https://github.com/mohamedyuusuf498/UGS_sport",
    image: "/images/projects/ugs-tournament.webp",
  },
  {
    title: "Hamdi's Travel",
    description:
      "A full-stack travel agency website where visitors browse destinations and filterable tour packages, view itineraries and photo galleries, and book trips through a multi-step form. An admin panel manages packages, bookings and gallery uploads.",
    tech: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Firebase Auth", "AWS S3"],
    githubUrl: "https://github.com/mohamedyuusuf498/-hamdis-travel",
    image: "/images/projects/hamdis-travel.webp",
    liveUrl: "https://hamdis-travel.vercel.app",
  },
  {
    title: "Tokyo Rail Pathfinder",
    description:
      "An interactive route finder for central Tokyo built on graph theory: 20 stations and 6 rail lines become a weighted graph, and Dijkstra's algorithm finds the shortest route. It compares the shortest route with the fewest-transfer one on distance, time and fare, animates the algorithm step by step, and lets you close a station to see the network reroute. A Discrete Structures group project.",
    tech: ["JavaScript", "HTML", "CSS", "Python", "Dijkstra's Algorithm", "Graph Theory"],
    image: "/images/projects/tokyo-rail-pathfinder.webp",
  },
];
