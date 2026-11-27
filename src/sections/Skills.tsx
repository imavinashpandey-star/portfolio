import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { links, modules } from '../data/profile';
import { SectionHeader } from '../components/SectionHeader';
import { Glyph } from '../components/Glyphs';
import { ExternalLink } from '../components/ExternalLink';

const EASE = [0.16, 1, 0.3, 1] as const;

export function Skills() {
  const [active, setActive] = useState(0);
  const current = modules[active];

  return (
    <section id="skills" aria-labelledby="skills-title" className="relative py-24 md:py-40">
      <div className="shell">
        <SectionHeader
          id="skills-title"
          index="03"
          label="Skills"
          title="What I'm exploring."
          aside="Four areas I'm actively learning. No percentages or ratings — just what I'm studying and where you can see it in code."
        />

        <div className="grid gap-10 md:grid-cols-12">
          {/* module list */}
          <ul className="border-t border-line md:col-span-7">
            {modules.map((m, i) => {
              const on = active === i;
              return (
                <li key={m.index} className="border-b border-line">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={on}
                      aria-controls={`module-${m.index}`}
                      onClick={() => setActive(i)}
                      onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
                      className="group grid w-full grid-cols-[44px_1fr_auto] items-baseline gap-2 py-6 text-left md:grid-cols-[72px_1fr_auto] md:py-8"
                    >
                      <span className={`font-mono text-xs transition-colors ${on ? 'text-accent' : 'text-dim'}`}>{m.index}</span>
                      <span
                        className={`display text-[clamp(1.9rem,4.4vw,3.6rem)] transition-[color,transform] duration-500 ${
                          on ? 'translate-x-0 text-ink' : 'text-dim group-hover:text-mute md:-translate-x-1'
                        }`}
                      >
                        {m.title}
                      </span>
                      <Plus className={`size-4 self-center transition-transform duration-500 ${on ? 'rotate-45 text-accent' : 'text-dim'}`} aria-hidden="true" />
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div
                        id={`module-${m.index}`}
                        role="region"
                        aria-label={m.title}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <div className="grid gap-6 pb-8 pl-[44px] md:pl-[72px]">
                          {/* glyph inline on small screens */}
                          <div className="lattice -ml-[44px] aspect-[4/3] border border-line md:hidden">
                            <Glyph kind={m.glyph} className="size-full" />
                          </div>
                          <p className="max-w-lg text-[15px] leading-relaxed text-mute md:text-base">{m.description}</p>
                          <ul className="flex flex-wrap gap-2" aria-label="Topics">
                            {m.topics.map((t) => (
                              <li key={t} className="border border-line px-2.5 py-1 font-mono text-[11px] text-mute">
                                {t}
                              </li>
                            ))}
                          </ul>
                          <p className="note text-[10px] text-dim">
                            {m.evidence.length > 0 ? (
                              <>
                                In code:{' '}
                                {m.evidence.map((r, k) => (
                                  <span key={r}>
                                    {k > 0 && ', '}
                                    <ExternalLink href={`${links.github}/${r}`} className="ulink text-mute hover:text-accent">
                                      {r}
                                    </ExternalLink>
                                  </span>
                                ))}
                              </>
                            ) : (
                              'Currently studying — no public repository yet.'
                            )}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>

          {/* sticky illustration panel (desktop / tablet) */}
          <div className="hidden md:col-span-5 md:block">
            <div className="sticky top-24">
              <figure className="lattice relative aspect-square border border-line bg-bg">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.glyph}
                    className="absolute inset-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Glyph kind={current.glyph} className="size-full" />
                  </motion.div>
                </AnimatePresence>
                <span className="note absolute left-3 top-3 text-[10px] text-dim">FIG. {current.index}</span>
                <span className="note absolute right-3 top-3 text-[10px] text-accent">{current.title}</span>
                {['left-0 top-0 border-l border-t', 'right-0 top-0 border-r border-t', 'left-0 bottom-0 border-l border-b', 'right-0 bottom-0 border-r border-b'].map((c) => (
                  <span key={c} aria-hidden="true" className={`absolute size-3 border-ink/60 ${c}`} />
                ))}
              </figure>
              <figcaption className="note mt-3 flex justify-between text-[10px] text-dim">
                <span>Hover or select a module</span>
                <span>
                  {current.index} / {String(modules.length).padStart(2, '0')}
                </span>
              </figcaption>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
