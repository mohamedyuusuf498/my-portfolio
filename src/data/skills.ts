import {
  Code2,
  Brain,
  Rocket,
  LineChart,
  Dumbbell,
  Cpu,
  BookOpen,
  Users,
  FolderGit2,
  Terminal,
  Globe,
  Bot,
  Monitor,
  Sparkles,
  Search,
  Target,
  Compass,
  Flame,
  Clock,
  Code,
  MessageSquare,
  Repeat,
  Mic,
  Focus,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface SkillTag {
  label: string;
  icon: LucideIcon;
}

export const INTERESTS: SkillTag[] = [
  { label: "Software Development", icon: Code2 },
  { label: "Artificial Intelligence", icon: Brain },
  { label: "Entrepreneurship", icon: Rocket },
  { label: "Forex Trading", icon: LineChart },
  { label: "Fitness", icon: Dumbbell },
  { label: "Technology", icon: Cpu },
  { label: "Learning New Skills", icon: BookOpen },
  { label: "Leadership & Personal Development", icon: Users },
];

export const TOOLS: SkillTag[] = [
  { label: "ChatGPT", icon: Bot },
  { label: "VS Code", icon: Code2 },
  { label: "GitHub", icon: FolderGit2 },
  { label: "Linux", icon: Terminal },
  { label: "Windows", icon: Monitor },
  { label: "Web Browsers", icon: Globe },
];

export const STRENGTHS: SkillTag[] = [
  { label: "Fast learner", icon: Sparkles },
  { label: "Curious about technology", icon: Search },
  { label: "Persistent problem-solver", icon: Target },
  { label: "Ambitious and growth-oriented", icon: Flame },
  { label: "Willing to explore new ideas", icon: Compass },
  { label: "Comfortable taking initiative and leadership roles", icon: Users },
];

export const GROWTH_AREAS: SkillTag[] = [
  { label: "Time management", icon: Clock },
  { label: "Advanced programming skills", icon: Code },
  { label: "Communication skills", icon: MessageSquare },
  { label: "Consistency", icon: Repeat },
  { label: "Public speaking", icon: Mic },
  { label: "Long-term focus and discipline", icon: Focus },
];
