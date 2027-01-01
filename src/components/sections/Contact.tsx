import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Mail, ArrowUpRight } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/icons/BrandIcons";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import { usePrefersReducedMotion } from "@/lib/hooks";

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const gradientRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !gradientRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        gradientRef.current,
        { backgroundPosition: "0% 50%" },
        {
          backgroundPosition: "100% 50%",
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative overflow-hidden px-6 py-28 sm:py-36"
    >
      <div
        ref={gradientRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(120deg, var(--color-blue) 0%, var(--color-ink) 30%, var(--color-violet) 60%, var(--color-ink) 90%)",
          backgroundSize: "260% 260%",
        }}
      />

      <div className="mx-auto max-w-3xl text-center">
        <Reveal>
          <SectionHeading index="06" label="Contact" title="Let's build something" align="center" />
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mx-auto mb-10 max-w-md text-mist-dim">
            Open to opportunities, collaborations, and conversations about software, AI, and
            building things that matter.
          </p>
        </Reveal>

        <Reveal delay={0.2}>
          <a
            href="mailto:mohanyusuf149@gmail.com"
            data-cursor-hover
            className="glow-ring group inline-flex items-center gap-3 rounded-full px-7 py-4 font-display text-lg font-medium text-mist"
          >
            <Mail size={18} className="text-blue" />
            mohanyusuf149@gmail.com
            <ArrowUpRight
              size={18}
              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </a>
        </Reveal>

        <Reveal delay={0.3} className="mt-10 flex items-center justify-center gap-4">
          <a
            href="https://github.com/mohamedyuusuf498"
            target="_blank"
            rel="me noopener noreferrer"
            data-cursor-hover
            aria-label="GitHub"
            className="glow-ring flex h-12 w-12 items-center justify-center rounded-full text-mist-dim transition-colors hover:text-mist"
          >
            <GithubIcon size={19} />
          </a>
          {/* TODO: replace href="#" with the real LinkedIn profile URL, and add it to sameAs in index.html */}
          <a
            href="#"
            data-cursor-hover
            aria-label="LinkedIn"
            className="glow-ring flex h-12 w-12 items-center justify-center rounded-full text-mist-dim transition-colors hover:text-mist"
          >
            <LinkedinIcon size={19} />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
