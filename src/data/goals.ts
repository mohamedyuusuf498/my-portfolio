import { GraduationCap, Briefcase, Wallet, Heart } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface GoalCategory {
  id: string;
  label: string;
  icon: LucideIcon;
  items: string[];
}

export const GOAL_CATEGORIES: GoalCategory[] = [
  {
    id: "academic",
    label: "Academic",
    icon: GraduationCap,
    items: [
      "Graduate with a high CGPA",
      "Improve programming and software development skills",
      "Complete all university projects and assignments",
      "Build a strong foundation in computer science and software engineering",
      "Improve problem-solving and analytical thinking",
    ],
  },
  {
    id: "career",
    label: "Career",
    icon: Briefcase,
    items: [
      "Become a professional Software Engineer",
      "Build successful software products and technology businesses",
      "Learn and apply AI in real-world projects",
      "Stay updated with modern tech and industry trends",
      "Develop leadership and project management skills",
    ],
  },
  {
    id: "financial",
    label: "Financial",
    icon: Wallet,
    items: [
      "Become a profitable and disciplined trader",
      "Develop additional income sources",
      "Improve financial management and budgeting",
      "Learn investing and trading responsibly",
      "Build long-term financial stability",
    ],
  },
  {
    id: "personal",
    label: "Personal",
    icon: Heart,
    items: [
      "Improve discipline and consistency",
      "Stay physically fit",
      "Build communication and leadership skills",
      "Continue personal growth",
      "Become a better version of himself every year",
    ],
  },
];
