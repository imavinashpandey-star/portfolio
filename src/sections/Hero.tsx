import { useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { academic, identity } from '../data/profile';
import { Constellation } from '../components/Constellation';

const EASE = [0.16, 1, 0.3, 1] as const;

function Line({ children, delay }: { children: ReactNode; delay: number }) {
  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <motion.span className="block" initial={{ y: '105%' }} animate={{ y: '0%' }} transition={{ duration: 1.1, delay, ease: EASE }}>
        {children}
      </motion.span>
    </span>
  );
}

const statements = identity.headline.split('. ').map((s) => s.replace(/\.$/, ''));

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const figRotate = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const figY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const figScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const nameY = useTransform(scrollYProgress, [0, 1], [0, -50]);

  return (
    <section id="home" ref={ref} aria-label="Introduction" className="relative overflow-hidden pt-16">
      <div className="shell relative flex min-h-[calc(100svh-4rem)] flex-col">
        {/* figure: bleeds off the right edge, sits behind the name */}
        <motion.div
          className="relative order-2 -mb-[12vw] -mr-[24%] ml-[6%] -mt-4 w-[118%] max-w-none sm:ml-[20%] sm:w-[90%] md:absolute md:right-[-6%] md:top-[44%] md:order-none md:m-0 md:w-[56%] md:-translate-y-1/2 lg:right-0 lg:w-[50%]"
          style={reduce ? undefined : { rotate: figRotate, y: figY, scale: figScale }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6, delay: 0.5 }}
        >
          <Constellation className="w-full" />
        </motion.div>

        <div className="relative z-10 order-1 flex flex-1 flex-col justify-center pb-6 pt-10 md:order-none md:pb-16 md:pt-16">
          <motion.p className="note mb-6 flex items-center gap-3 md:mb-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.1 }}>
            <span className="inline-block h-px w-8 bg-accent" />
            Hello, world. I'm
          </motion.p>

          <motion.h1 className="display text-[19vw] leading-[0.84] sm:text-[16vw] md:text-[11.5vw] xl:text-[10.6rem]" style={reduce ? undefined : { y: nameY }}>
            <Line delay={0.15}>{identity.first}</Line>
            <Line delay={0.27}>
              {identity.last}
              <span className="text-accent">.</span>
            </Line>
          </motion.h1>

          <motion.div
            className="mt-8 max-w-xl md:mt-12"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.6, ease: EASE }}
          >
            <p className="font-display text-lg font-medium leading-snug tracking-[-0.01em] text-ink md:text-xl">{identity.discipline}</p>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-mute md:text-base">{identity.heroDescription}</p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a
                href="#projects"
                className="group inline-flex items-center justify-between gap-6 bg-ink px-5 py-4 font-mono text-[12px] uppercase tracking-[0.12em] text-bg transition-colors hover:bg-accent sm:justify-start"
              >
                Explore My Work
                <ArrowDownRight className="size-4 transition-transform duration-300 group-hover:rotate-[-45deg]" />
              </a>
              <a
                href="#contact"
                className="group inline-flex items-center justify-between gap-6 border border-line px-5 py-4 font-mono text-[12px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink sm:justify-start"
              >
                Connect With Me
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            </div>
          </motion.div>
        </div>

        {/* positioning band */}
        <motion.div
          className="relative z-10 order-3 grid grid-cols-1 border-t border-line bg-bg/80 backdrop-blur-[2px] md:order-none lg:grid-cols-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.9 }}
        >
          <ol className="grid grid-cols-3 lg:col-span-8">
            {statements.map((s, i) => (
              <li key={s} className={`py-5 pr-3 md:py-7 ${i > 0 ? 'border-l border-line pl-3 md:pl-6' : ''}`}>
                <span className="note block text-[10px] text-dim">0{i + 1}</span>
                <span className="mt-2 block font-display text-[15px] font-medium leading-tight tracking-[-0.01em] sm:text-lg md:text-2xl">
                  {s}
                  <span className="text-accent">.</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="flex items-end justify-between gap-4 border-t border-line py-5 lg:col-span-4 lg:border-l lg:border-t-0 lg:py-7 lg:pl-6">
            <p className="max-w-[16rem] text-sm leading-relaxed text-mute">{identity.supporting}</p>
            <p className="note shrink-0 text-right text-[10px] leading-relaxed text-dim">
              {academic.degree} · CSE (AI)
              <br />
              {academic.year}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
