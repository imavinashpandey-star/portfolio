import type { ReactNode } from 'react';
import { motion } from 'motion/react';

interface Props {
  index: string;
  label: string;
  title: string;
  /** Rendered beside the title on desktop, below it on mobile. */
  aside?: ReactNode;
  id?: string;
}

const EASE = [0.16, 1, 0.3, 1] as const;

/** Editorial section opener: mono folio rail + oversized masked-word headline. */
export function SectionHeader({ index, label, title, aside, id }: Props) {
  const words = title.split(' ');
  const last = words.length - 1;
  return (
    <header className="mb-14 md:mb-24">
      <div className="note mb-8 flex items-center gap-4 md:mb-12">
        <span className="text-accent">§ {index}</span>
        <motion.span
          aria-hidden="true"
          className="h-px flex-1 origin-left bg-line"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: EASE }}
        />
        <span>{label}</span>
      </div>
      <div className="grid gap-8 md:grid-cols-12 md:items-end">
        <h2 id={id} className="display text-[clamp(2.6rem,7.2vw,6.4rem)] md:col-span-9">
          {words.map((w, i) => {
            // Final word keeps its punctuation; the period is set in the accent colour.
            const dot = i === last && w.endsWith('.');
            return (
              <span key={i} className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                <motion.span
                  className="inline-block"
                  initial={{ y: '110%' }}
                  whileInView={{ y: '0%' }}
                  viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                  transition={{ duration: 0.9, delay: i * 0.045, ease: EASE }}
                >
                  {dot ? w.slice(0, -1) : w}
                  {dot && <span className="text-accent">.</span>}
                </motion.span>
                {i < last && ' '}
              </span>
            );
          })}
        </h2>
        {aside && <div className="text-[15px] leading-relaxed text-mute md:col-span-3 md:pb-3">{aside}</div>}
      </div>
    </header>
  );
}
