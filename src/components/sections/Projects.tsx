import { motion } from "framer-motion";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import ProjectCard from "@/components/ProjectCard";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { PROJECTS } from "@/data/projects";

export default function Projects() {
  return (
    <section id="projects" className="relative px-6 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading index="05" label="Projects" title="Selected work" />
        </Reveal>
        <Reveal delay={0.05}>
          <p className="mb-12 max-w-xl text-mist-dim">
            A placeholder showcase — swap these cards for real projects once they're ready to share.
          </p>
        </Reveal>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={staggerContainer(0.1)}
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {PROJECTS.map((project, i) => (
            <motion.div key={i} variants={staggerItem}>
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
