import { useState } from "react";
import { MotionConfig } from "framer-motion";
import Preloader from "./components/Preloader";
import CustomCursor from "./components/CustomCursor";
import NoiseOverlay from "./components/NoiseOverlay";
import Landscape from "./components/Landscape";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Hero from "./components/sections/Hero";
import About from "./components/sections/About";
import Goals from "./components/sections/Goals";
import Skills from "./components/sections/Skills";
import Projects from "./components/sections/Projects";
import Contact from "./components/sections/Contact";
import { SmoothScrollProvider } from "./lib/smooth-scroll";

export default function App() {
  const [isReady, setIsReady] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        <Preloader onReveal={() => setIsReady(true)} />
        <CustomCursor />
        <Landscape />
        <NoiseOverlay />
        <Navbar />
        <main className="relative z-10">
          <Hero isReady={isReady} />
          <About />
          <Goals />
          <Skills />
          <Projects />
          <Contact />
        </main>
        <div className="relative z-10">
          <Footer />
        </div>
      </SmoothScrollProvider>
    </MotionConfig>
  );
}
