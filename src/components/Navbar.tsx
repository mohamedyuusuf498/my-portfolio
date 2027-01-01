import { useEffect, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useActiveSection } from "@/lib/hooks";
import { useSmoothScroll } from "@/lib/smooth-scroll";

const NAV_LINKS = [
  { id: "about", label: "About" },
  { id: "goals", label: "Goals" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];

const NAV_IDS = NAV_LINKS.map((l) => l.id);

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection(NAV_IDS);
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = (id: string) => (e: ReactMouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollTo(`#${id}`, { offset: -84 });
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <motion.div
        animate={{
          paddingTop: scrolled ? 12 : 24,
          paddingBottom: scrolled ? 12 : 24,
          backgroundColor: scrolled ? "rgba(10,10,15,0.65)" : "rgba(10,10,15,0)",
          borderBottomColor: scrolled ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0)",
          backdropFilter: scrolled ? "blur(16px)" : "blur(0px)",
        }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto flex max-w-6xl items-center justify-between border-b px-6"
      >
        <a
          href="#home"
          onClick={handleNav("home")}
          data-cursor-hover
          className="font-display text-3xl font-bold tracking-tight text-mist sm:text-4xl"
        >
          MYA<span className="text-blue">.</span>
        </a>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={handleNav(link.id)}
              data-cursor-hover
              className="relative px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors"
            >
              {active === link.id && (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute inset-x-3 -bottom-0.5 h-px bg-gradient-to-r from-blue to-violet"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className={active === link.id ? "text-mist" : "text-mist-dim hover:text-mist"}>
                {link.label}
              </span>
            </a>
          ))}
        </nav>

        <a
          href="#contact"
          onClick={handleNav("contact")}
          data-cursor-hover
          className="hidden rounded-full border border-white/10 px-4 py-2 font-mono text-xs uppercase tracking-wider text-mist transition-colors hover:border-blue/50 hover:text-blue md:block"
        >
          Let's talk
        </a>

        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="text-mist md:hidden"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          data-cursor-hover
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </motion.div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            aria-label="Main"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="glass mx-4 mt-2 overflow-hidden rounded-2xl md:hidden"
          >
            <div className="flex flex-col gap-1 p-4">
              {NAV_LINKS.map((link, i) => (
                <motion.a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={handleNav(link.id)}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`rounded-lg px-3 py-2.5 font-mono text-sm uppercase tracking-wide ${
                    active === link.id ? "text-blue" : "text-mist-dim"
                  }`}
                >
                  {link.label}
                </motion.a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
