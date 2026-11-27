import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { links, navItems } from '../data/profile';
import { useActiveSection } from '../hooks/useActiveSection';
import { GitHubMark } from './GitHubMark';
import { ExternalLink } from './ExternalLink';

const ids = [...navItems.map((n) => n.id), 'github'];
/** Sections without their own nav item highlight their parent. */
const parentOf: Record<string, string> = { github: 'projects' };

export function Nav() {
  const raw = useActiveSection(ids);
  const active = parentOf[raw] ?? raw;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { scrollY, scrollYProgress } = useScroll();
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 24));

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    const mq = window.matchMedia('(min-width: 768px)');
    const onWide = () => mq.matches && setOpen(false);
    mq.addEventListener('change', onWide);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onWide);
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-500 ${
          scrolled || open ? 'border-line bg-bg/85 backdrop-blur-md' : 'border-transparent'
        }`}
      >
        <nav aria-label="Primary" className="shell flex h-16 items-center justify-between gap-6">
          <a href="#home" className="shrink-0 whitespace-nowrap font-display text-[15px] font-semibold tracking-[-0.01em]" onClick={() => setOpen(false)}>
            AVINASH PANDEY<span className="text-accent">.</span>
          </a>

          <ul className="hidden items-center gap-5 md:flex lg:gap-9">
            {navItems.map((item, i) => {
              const on = active === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={on ? 'location' : undefined}
                    className={`relative flex items-baseline gap-1.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                      on ? 'text-ink' : 'text-mute hover:text-ink'
                    }`}
                  >
                    <span className={`hidden text-[9px] lg:inline ${on ? 'text-accent' : 'text-dim'}`}>0{i + 1}</span>
                    {item.label}
                    {on && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute inset-x-0 -bottom-px h-px bg-accent"
                        transition={{ type: 'spring', stiffness: 400, damping: 36 }}
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            <ExternalLink
              href={links.github}
              className="hidden items-center gap-2 border border-line px-3 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-accent hover:text-accent sm:inline-flex"
            >
              <GitHubMark className="size-3.5" /> <span className="md:max-lg:sr-only">GitHub</span>
            </ExternalLink>
            <button
              ref={toggleRef}
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
              className="flex h-10 items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] md:hidden"
            >
              <span>{open ? 'Close' : 'Menu'}</span>
              <span aria-hidden="true" className="relative block h-2.5 w-5">
                <span className={`absolute left-0 h-px w-5 bg-ink transition-transform duration-300 ${open ? 'top-1/2 rotate-45' : 'top-0'}`} />
                <span className={`absolute left-0 h-px w-5 bg-ink transition-transform duration-300 ${open ? 'top-1/2 -rotate-45' : 'bottom-0'}`} />
              </span>
            </button>
          </div>
        </nav>
        <motion.div aria-hidden="true" className="absolute inset-x-0 bottom-[-1px] h-px origin-left bg-accent/70" style={{ scaleX: scrollYProgress }} />
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-40 flex flex-col bg-bg pt-16 md:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="shell mt-6 flex-1">
              {navItems.map((item, i) => (
                <motion.li
                  key={item.id}
                  className="border-b border-line"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + i * 0.045, duration: 0.45 }}
                >
                  <a
                    href={`#${item.id}`}
                    onClick={() => setOpen(false)}
                    aria-current={active === item.id ? 'location' : undefined}
                    className="flex items-baseline justify-between py-4"
                  >
                    <span className={`display text-[2.6rem] ${active === item.id ? 'text-accent' : 'text-ink'}`}>{item.label}</span>
                    <span className="note">0{i + 1}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="shell flex flex-col gap-3 pb-8">
              <ExternalLink href={links.github} className="note flex items-center justify-between border-t border-line pt-4 text-ink">
                GitHub <ArrowUpRight className="size-4" />
              </ExternalLink>
              <ExternalLink href={links.linkedin} className="note flex items-center justify-between text-ink">
                LinkedIn <ArrowUpRight className="size-4" />
              </ExternalLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
