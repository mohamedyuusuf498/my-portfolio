import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ChevronDown } from "lucide-react";
import MagneticButton from "@/components/MagneticButton";
import CodeLens from "@/components/CodeLens";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { useSmoothScroll } from "@/lib/smooth-scroll";

function SplitHeadline({ text, start }: { text: string; start: boolean }) {
  const words = text.split(" ");
  let globalIndex = 0;

  return (
    <h1
      aria-label={text}
      className="font-display text-5xl font-bold leading-[1.05] tracking-tight text-mist sm:text-6xl lg:text-7xl"
    >
      {words.map((word, wi) => (
        <span key={wi} className="mr-[0.28em] inline-block last:mr-0">
          {word.split("").map((char, ci) => {
            const idx = globalIndex++;
            return (
              <motion.span
                key={ci}
                className="inline-block"
                initial={{ y: 40, opacity: 0, filter: "blur(10px)" }}
                animate={start ? { y: 0, opacity: 1, filter: "blur(0px)" } : {}}
                transition={{
                  duration: 0.7,
                  ease: [0.16, 1, 0.3, 1],
                  delay: 0.45 + idx * 0.028,
                }}
              >
                {char}
              </motion.span>
            );
          })}
          {/* Invisible at the end of an inline-block, but keeps the words apart for crawlers. */}{" "}
        </span>
      ))}
    </h1>
  );
}

function ShimmerWord({ children }: { children: string }) {
  return <span className="text-shimmer font-semibold">{children}</span>;
}

export default function Hero({ isReady }: { isReady: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.to(textRef.current, {
        yPercent: 24,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.5,
        },
      });
      gsap.to(imageRef.current, {
        yPercent: -14,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.5,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden px-6 pb-20 pt-32"
    >
      <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-16 lg:grid-cols-2 lg:items-center lg:gap-12">
        <div ref={textRef} className="order-2 flex flex-col items-start gap-6 lg:order-1">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={isReady ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="font-mono text-xs text-mist-dim">Open to opportunities</span>
          </motion.div>

          <SplitHeadline text="Mohamed Yusuf Abdi" start={isReady} />

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={isReady ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl text-lg text-mist-dim sm:text-xl"
          >
            Software Engineering Student <span className="mx-1 text-mist-faint">|</span> Aspiring{" "}
            <ShimmerWord>AI Engineer</ShimmerWord> &amp; <ShimmerWord>Entrepreneur</ShimmerWord>{" "}
            <span className="mx-1 text-mist-faint">|</span> Malaysia
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={isReady ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 1.05, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-4 pt-2"
          >
            <MagneticButton
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("#projects", { offset: -40 });
              }}
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3.5 font-medium text-white shadow-[0_0_0_1px_rgba(255,255,255,0.1)_inset] transition-shadow duration-300 hover:shadow-[0_0_44px_-6px_var(--color-violet)]"
            >
              View Projects
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </MagneticButton>
            <MagneticButton
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("#contact", { offset: -40 });
              }}
              className="glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-medium text-mist transition-colors hover:text-blue"
            >
              Contact Me
            </MagneticButton>
          </motion.div>
        </div>

        <div ref={imageRef} className="relative order-1 mx-auto w-full max-w-md lg:order-2 lg:mx-0">
          <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
            <div className="h-72 w-72 rounded-full bg-blue/30 blur-[90px] animate-blob-a sm:h-96 sm:w-96" />
            <div className="absolute h-64 w-64 rounded-full bg-violet/30 blur-[90px] animate-blob-b sm:h-80 sm:w-80" />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.85, filter: "blur(24px)" }}
            animate={isReady ? { opacity: 1, scale: 1, filter: "blur(0px)" } : {}}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          >
            <div className="animate-float">
              <CodeLens
                src="/images/mohamed-yusuf-abdi.jpg"
                maskSrc="/images/hero-mask.png"
                rippleClassName="rounded-[2.5rem]"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] border border-white/10">
                  <img
                    src="/images/mohamed-yusuf-abdi.jpg"
                    alt="Portrait of Mohamed Yusuf Abdi (محمد يوسف عبدي), Software Engineering student at UTHM, in round glasses and a black turtleneck"
                    width={1086}
                    height={1448}
                    fetchPriority="high"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-br from-blue/15 via-transparent to-violet/20 mix-blend-overlay" />
                </div>
              </CodeLens>
            </div>
          </motion.div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={isReady ? { opacity: 1 } : {}}
        transition={{ delay: 1.6, duration: 0.8 }}
        className="absolute inset-x-0 bottom-8 hidden items-center gap-2 sm:flex sm:flex-col"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-mist-faint">Scroll</span>
        <div className="animate-bounce-y">
          <ChevronDown size={18} className="text-mist-faint" />
        </div>
      </motion.div>
    </section>
  );
}
