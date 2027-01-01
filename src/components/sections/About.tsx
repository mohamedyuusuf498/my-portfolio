import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { Calendar, GraduationCap, MapPin, School } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/lib/hooks";

const INFO = [
  { icon: MapPin, label: "Nationality", value: "Somali" },
  { icon: MapPin, label: "Based in", value: "Malaysia" },
  { icon: School, label: "University", value: "Universiti Tun Hussein Onn Malaysia (UTHM)" },
  { icon: GraduationCap, label: "Degree", value: "Bachelor of Software Engineering" },
  { icon: Calendar, label: "Currently", value: "Semester 4" },
];

const PARAGRAPH =
  "I am a motivated and ambitious Software Engineering student who enjoys learning, exploring new ideas, and continuously improving myself. I naturally like taking initiative, leading people, and working on projects that create value. I am passionate about technology, entrepreneurship, and personal development. I believe in lifelong learning and always look for opportunities to gain new knowledge and skills.";

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const wordsRef = useRef<HTMLParagraphElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const words = PARAGRAPH.split(" ");

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !wordsRef.current) return;
    const ctx = gsap.context(() => {
      const wordEls = wordsRef.current!.querySelectorAll("span.word");
      gsap.set(wordEls, { opacity: 0.14 });
      gsap.to(wordEls, {
        opacity: 1,
        stagger: 0.03,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          end: "top 10%",
          scrub: 0.4,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section ref={sectionRef} id="about" className="relative px-6 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading index="02" label="About" title="A little about me" />
        </Reveal>

        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <motion.ul
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={staggerContainer(0.09)}
            className="glass flex flex-col gap-5 rounded-3xl p-8"
          >
            {INFO.map(({ icon: Icon, label, value }) => (
              <motion.li key={label} variants={staggerItem} className="flex items-start gap-4">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue/20 to-violet/20 text-blue">
                  <Icon size={16} />
                </span>
                <span className="flex flex-col">
                  <span className="font-mono text-xs uppercase tracking-wider text-mist-faint">
                    {label}
                  </span>
                  <span className="text-mist">{value}</span>
                </span>
              </motion.li>
            ))}
          </motion.ul>

          <p ref={wordsRef} className="text-balance text-xl leading-relaxed text-mist-dim sm:text-2xl">
            {words.map((word, i) => (
              <span key={i} className="word mr-[0.28em] inline-block">
                {word}{" "}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
