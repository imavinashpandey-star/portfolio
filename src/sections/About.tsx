import { useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { about, academic, identity, links } from '../data/profile';
import { Reveal } from '../components/Reveal';
import { SectionHeader } from '../components/SectionHeader';
import { ExternalLink } from '../components/ExternalLink';

type Row = { k: string; v: string; href?: string };

const tabs: { id: string; label: string; rows: Row[] }[] = [
  {
    id: 'academic',
    label: 'Academic',
    rows: [
      { k: 'Degree', v: academic.degree },
      { k: 'Programme', v: academic.programme },
      { k: 'Year', v: academic.year },
      { k: 'Started', v: String(academic.startedYear) },
    ],
  },
  {
    id: 'focus',
    label: 'Focus',
    rows: [
      { k: 'Building', v: 'Web development' },
      { k: 'Languages', v: 'Python · Java · JavaScript' },
      { k: 'Exploring', v: 'Artificial Intelligence' },
      { k: 'Approach', v: 'Learning by building' },
    ],
  },
  {
    id: 'elsewhere',
    label: 'Elsewhere',
    rows: [
      { k: 'GitHub', v: `@${links.githubHandle}`, href: links.github },
      { k: 'LinkedIn', v: 'Avinash Pandey', href: links.linkedin },
    ],
  },
];

function ProfilePanel({ avatar }: { avatar?: string }) {
  const [active, setActive] = useState(0);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (active + dir + tabs.length) % tabs.length;
    setActive(next);
    btns.current[next]?.focus();
  };

  return (
    <div className="border border-line bg-bg-2">
      <div className="flex items-center gap-4 border-b border-line p-4">
        <div className="lattice relative size-14 shrink-0 overflow-hidden border border-line">
          {avatar && <img src={avatar} alt="Avinash Pandey's GitHub avatar" width={56} height={56} loading="lazy" className="size-full object-cover grayscale" />}
        </div>
        <div className="min-w-0">
          <p className="font-display text-lg font-medium tracking-[-0.01em]">{identity.name}</p>
          <p className="note mt-1 truncate text-[10px]">Profile · ID card</p>
        </div>
        <span className="note ml-auto hidden text-[10px] text-dim lg:block">REF/AP-01</span>
      </div>

      <div role="tablist" aria-label="Profile details" className="grid grid-cols-3 border-b border-line" onKeyDown={onKey}>
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              btns.current[i] = el;
            }}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={active === i}
            aria-controls={`panel-${t.id}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            className={`relative py-3 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${i > 0 ? 'border-l border-line' : ''} ${
              active === i ? 'text-ink' : 'text-dim hover:text-mute'
            }`}
          >
            {t.label}
            {active === i && <motion.span layoutId="about-tab" className="absolute inset-x-0 bottom-[-1px] h-px bg-accent" />}
          </button>
        ))}
      </div>

      <div className="relative min-h-[212px] p-4">
        <AnimatePresence mode="wait">
          <motion.dl
            key={tabs[active].id}
            role="tabpanel"
            id={`panel-${tabs[active].id}`}
            aria-labelledby={`tab-${tabs[active].id}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            {tabs[active].rows.map((r) => (
              <div key={r.k} className="grid grid-cols-[96px_1fr] gap-3 border-b border-line-soft py-3 last:border-0">
                <dt className="note text-[10px] text-dim">{r.k}</dt>
                <dd className="text-sm text-ink">
                  {r.href ? (
                    <ExternalLink href={r.href} className="ulink hover:text-accent">
                      {r.v} ↗
                    </ExternalLink>
                  ) : (
                    r.v
                  )}
                </dd>
              </div>
            ))}
          </motion.dl>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function About({ avatar }: { avatar?: string }) {
  const [lead, ...rest] = about;
  return (
    <section id="about" aria-labelledby="about-title" className="relative py-24 md:py-40">
      <div className="shell">
        <SectionHeader id="about-title" index="02" label="About" title="A little about the person behind the code." />

        <div className="grid gap-14 md:grid-cols-12 md:gap-10">
          <Reveal className="md:col-span-5 lg:col-span-4">
            <div className="md:sticky md:top-24">
              <ProfilePanel avatar={avatar} />
            </div>
          </Reveal>

          <div className="md:col-span-7 lg:col-span-7 lg:col-start-6">
            <Reveal>
              <p className="font-display text-[1.6rem] font-normal leading-[1.2] tracking-[-0.02em] text-ink md:text-[2.15rem]">{lead}</p>
            </Reveal>
            <div className="mt-10 grid gap-x-10 gap-y-6 border-t border-line pt-10 lg:grid-cols-2">
              {rest.map((p, i) => (
                <Reveal key={i} delay={i * 0.06} className={i === rest.length - 1 ? 'lg:col-span-2' : ''}>
                  <p className="flex gap-4 text-[15px] leading-[1.75] text-mute md:text-base">
                    <span className="note pt-1 text-[10px] text-accent">{String(i + 1).padStart(2, '0')}</span>
                    <span>{p}</span>
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
