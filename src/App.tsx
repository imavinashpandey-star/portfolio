import { MotionConfig } from 'motion/react';
import { useGitHub } from './hooks/useGitHub';
import { Nav } from './components/Nav';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { Skills } from './sections/Skills';
import { Projects } from './sections/Projects';
import { GitHub } from './sections/GitHub';
import { Journey } from './sections/Journey';
import { Contact } from './sections/Contact';
import { Footer } from './sections/Footer';

export default function App() {
  const gh = useGitHub();
  return (
    <MotionConfig reducedMotion="user">
      <div className="grain relative">
        <div className="guides" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <a href="#main" className="sr-only z-[200] bg-accent px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <Nav />
        <main id="main" className="relative z-[1]">
          <Hero />
          <About avatar={gh.data?.profile.avatar_url} />
          <Skills />
          <Projects gh={gh} />
          <GitHub gh={gh} />
          <Journey />
          <Contact />
        </main>
        <div className="relative z-[1]">
          <Footer />
        </div>
      </div>
    </MotionConfig>
  );
}
