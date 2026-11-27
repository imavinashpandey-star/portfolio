import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { journey, links, type JourneyItem } from '../data/profile';
import { SectionHeader } from '../components/SectionHeader';
import { ExternalLink } from '../components/ExternalLink';

const SOURCE: Record<JourneyItem['source'], string> = {
  academic: 'Academic',
  github: 'Verified · GitHub',
  now: 'In progress',
};

export function Journey() {
  const list = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 70%', 'end 60%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="journey" aria-labelledby="journey-title" className="relative py-24 md:py-40">
      <div className="shell">
        <SectionHeader
          id="journey-title"
          index="06"
          label="Journey"
          title="An ongoing journey."
          aside="Milestones so far. GitHub dates are taken from repository creation; the rest is my academic path."
        />

        <ol ref={list} className="relative">
          {/* rail */}
          <span aria-hidden="true" className="absolute bottom-0 left-[5px] top-0 w-px bg-line md:left-[calc(25%+5px)]" />
          <motion.span
            aria-hidden="true"
            className="absolute bottom-0 left-[5px] top-0 w-px origin-top bg-accent md:left-[calc(25%+5px)]"
            style={{ scaleY: progress }}
          />
          {journey.map((item, i) => (
            <motion.li
              key={item.title}
              className="relative grid gap-3 pb-14 pl-9 last:pb-0 md:grid-cols-4 md:gap-0 md:pb-20 md:pl-0"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -15% 0px' }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <span
                aria-hidden="true"
                className={`absolute left-0 top-2 size-[11px] border md:left-[25%] ${
                  item.source === 'now' ? 'border-accent bg-accent' : 'border-mute bg-bg'
                }`}
              />
              <div className="md:pr-10 md:text-right">
                <p className="display text-2xl md:text-3xl">{item.when}</p>
                <p className="note mt-2 text-[10px] text-dim">
                  {String(i + 1).padStart(2, '0')} · {SOURCE[item.source]}
                </p>
              </div>
              <div className="md:col-span-3 md:pl-12">
                <h3 className="font-display text-[1.6rem] font-medium leading-tight tracking-[-0.02em] md:text-4xl">{item.title}</h3>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-mute md:text-base">{item.body}</p>
                {item.repo && (
                  <ExternalLink href={`${links.github}/${item.repo}`} className="note ulink mt-4 inline-flex items-center gap-1.5 text-[10px] text-ink hover:text-accent">
                    {item.repo} <ArrowUpRight className="size-3" aria-hidden="true" />
                  </ExternalLink>
                )}
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
