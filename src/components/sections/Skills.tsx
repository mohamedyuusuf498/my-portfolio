import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { INTERESTS, TOOLS, STRENGTHS, GROWTH_AREAS } from "@/data/skills";

function PanelHeading({ label }: { label: string }) {
  return (
    <h3 className="mb-6 font-mono text-xs uppercase tracking-[0.25em] text-mist-faint">{label}</h3>
  );
}

function StrengthRow({
  label,
  icon: Icon,
  index,
}: {
  label: string;
  icon: LucideIcon;
  index: number;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  return (
    <li ref={ref} className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <Icon size={15} className="text-blue" />
        <span className="text-sm text-mist">{label}</span>
      </div>
      <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/5">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : {}}
          transition={{ duration: 0.9, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: "left" }}
          className="h-full rounded-full bg-gradient-to-r from-blue to-violet"
        />
      </div>
    </li>
  );
}

export default function Skills() {
  return (
    <section id="skills" className="relative px-6 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading index="04" label="Skills" title="What I bring & what I'm building" />
        </Reveal>

        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal className="glass rounded-3xl p-8">
            <PanelHeading label="Interests" />
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={staggerContainer(0.05)}
              className="flex flex-wrap gap-2.5"
            >
              {INTERESTS.map(({ label, icon: Icon }) => (
                <motion.span
                  key={label}
                  variants={staggerItem}
                  whileHover={{ scale: 1.06, y: -3 }}
                  transition={{ type: "spring", stiffness: 400, damping: 12 }}
                  data-cursor-hover
                  className="glass flex items-center gap-2 rounded-full px-4 py-2 text-sm text-mist-dim"
                >
                  <Icon size={14} className="text-violet" />
                  {label}
                </motion.span>
              ))}
            </motion.div>
          </Reveal>

          <Reveal delay={0.1} className="glass rounded-3xl p-8">
            <PanelHeading label="Daily Tools" />
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={staggerContainer(0.06)}
              className="flex flex-wrap gap-4"
            >
              {TOOLS.map(({ label, icon: Icon }) => (
                <motion.div
                  key={label}
                  variants={staggerItem}
                  whileHover={{ y: -6 }}
                  data-cursor-hover
                  className="flex flex-col items-center gap-2.5 rounded-2xl border border-white/5 bg-white/[0.02] px-5 py-4 transition-colors hover:border-blue/30"
                >
                  <Icon size={20} className="text-mist" />
                  <span className="font-mono text-[11px] text-mist-faint">{label}</span>
                </motion.div>
              ))}
            </motion.div>
          </Reveal>

          <Reveal delay={0.15} className="glass rounded-3xl p-8">
            <PanelHeading label="Strengths" />
            <ul className="flex flex-col gap-5">
              {STRENGTHS.map((s, i) => (
                <StrengthRow key={s.label} {...s} index={i} />
              ))}
            </ul>
          </Reveal>

          <Reveal
            delay={0.2}
            className="rounded-3xl border border-dashed border-white/10 bg-white/[0.015] p-8"
          >
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-mono text-xs uppercase tracking-[0.25em] text-mist-faint">
                Currently Improving
              </h3>
              <span className="font-mono text-[10px] text-amber/70">honest &amp; ongoing</span>
            </div>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={staggerContainer(0.05)}
              className="flex flex-wrap gap-2.5"
            >
              {GROWTH_AREAS.map(({ label, icon: Icon }) => (
                <motion.span
                  key={label}
                  variants={staggerItem}
                  className="flex items-center gap-2 rounded-full border border-amber/20 px-4 py-2 text-sm text-mist-dim"
                >
                  <Icon size={14} className="text-amber" />
                  {label}
                </motion.span>
              ))}
            </motion.div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
