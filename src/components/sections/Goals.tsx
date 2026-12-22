import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import { GOAL_CATEGORIES } from "@/data/goals";
import { staggerContainer, staggerItem } from "@/lib/motion";

export default function Goals() {
  const [activeId, setActiveId] = useState(GOAL_CATEGORIES[0].id);
  const active = GOAL_CATEGORIES.find((c) => c.id === activeId)!;

  return (
    <section id="goals" className="relative px-6 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading index="03" label="Goals" title="What I'm working toward" />
        </Reveal>

        <Reveal delay={0.1} className="mb-10 flex flex-wrap gap-2">
          {GOAL_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = cat.id === activeId;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveId(cat.id)}
                data-cursor-hover
                className={`relative flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-sm transition-colors ${
                  isActive ? "text-white" : "text-mist-dim hover:text-mist"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="goal-tab-pill"
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-blue to-violet"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <Icon size={15} className="relative" />
                <span className="relative">{cat.label}</span>
              </button>
            );
          })}
        </Reveal>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeId}
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={staggerContainer(0.06)}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {active.items.map((item, i) => (
              <motion.div
                key={item}
                variants={staggerItem}
                className="glass group flex flex-col gap-4 rounded-2xl p-6 transition-colors hover:border-white/20"
              >
                <span className="font-mono text-sm text-blue/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="text-mist-dim transition-colors group-hover:text-mist">{item}</p>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
