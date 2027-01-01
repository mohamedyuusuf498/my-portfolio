import { useRef } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { GithubIcon } from "@/components/icons/BrandIcons";
import { useFinePointer } from "@/lib/hooks";
import type { Project } from "@/data/projects";

export default function ProjectCard({ project }: { project: Project }) {
  const ref = useRef<HTMLDivElement>(null);
  const isFine = useFinePointer();

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const springConfig = { stiffness: 200, damping: 22, mass: 0.4 };
  const sx = useSpring(px, springConfig);
  const sy = useSpring(py, springConfig);

  const rotateX = useTransform(sy, [0, 1], [8, -8]);
  const rotateY = useTransform(sx, [0, 1], [-8, 8]);

  const handleMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!isFine || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    px.set(x);
    py.set(y);
    ref.current.style.setProperty("--mx", `${x * 100}%`);
    ref.current.style.setProperty("--my", `${y * 100}%`);
  };

  const handleLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.article
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className="group glass relative h-full overflow-hidden rounded-3xl p-7"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(320px circle at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--color-blue) 18%, transparent), transparent 70%)",
        }}
      />

      <div className="relative flex h-full flex-col gap-5" style={{ transform: "translateZ(40px)" }}>
        {project.image && (
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-raised">
            <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
              <span className="h-2 w-2 rounded-full bg-white/15" />
              <span className="h-2 w-2 rounded-full bg-white/15" />
              <span className="h-2 w-2 rounded-full bg-white/15" />
            </div>
            <div className="aspect-[12/5] overflow-hidden">
              <img
                src={project.image}
                alt={`Screenshot of ${project.title}`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="font-mono text-xs text-mist-faint">Featured Project</span>
          <div className="flex items-center gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-hover
                aria-label={`View ${project.title} source on GitHub`}
                className="text-mist-dim transition-colors hover:text-blue"
              >
                <GithubIcon size={17} />
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor-hover
                aria-label={`View ${project.title} live demo`}
                className="text-mist-dim transition-colors hover:text-blue"
              >
                <ExternalLink size={17} />
              </a>
            )}
          </div>
        </div>

        <h3 className="font-display text-xl font-semibold text-mist">{project.title}</h3>
        <p className="flex-1 text-sm leading-relaxed text-mist-dim">{project.description}</p>

        <div className="flex flex-wrap gap-2 pt-2">
          {project.tech.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-white/10 px-3 py-1 font-mono text-[11px] text-mist-dim"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </motion.article>
  );
}
