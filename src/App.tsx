import { useState } from "react";
import { MotionConfig } from "framer-motion";
import Preloader from "./components/Preloader";
import CustomCursor from "./components/CustomCursor";
import NoiseOverlay from "./components/NoiseOverlay";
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
        <NoiseOverlay />
        <Navbar />
        <main>
          <Hero isReady={isReady} />
          <About />
          <Goals />
          <Skills />
          <Projects />
          <Contact />
        </main>
        <Footer />
      </SmoothScrollProvider>
    </MotionConfig>
  );
}
