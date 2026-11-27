import { identity, links, navItems } from '../data/profile';
import { ExternalLink } from '../components/ExternalLink';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative border-t border-line pt-16 md:pt-24">
      <div className="shell">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="font-display text-2xl font-semibold tracking-[-0.01em]">
              AVINASH PANDEY<span className="text-accent">.</span>
            </p>
            <p className="mt-3 max-w-xs text-mute">{identity.footerLine}</p>
          </div>
          <nav aria-label="Footer" className="md:col-span-3">
            <p className="note mb-4 text-[10px] text-dim">Index</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm md:grid-cols-1">
              {navItems.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} className="ulink text-mute hover:text-ink">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-3">
            <p className="note mb-4 text-[10px] text-dim">Elsewhere</p>
            <ul className="space-y-2 text-sm">
              <li>
                <ExternalLink href={links.github} className="ulink text-mute hover:text-ink">GitHub ↗</ExternalLink>
              </li>
              <li>
                <ExternalLink href={links.linkedin} className="ulink text-mute hover:text-ink">LinkedIn ↗</ExternalLink>
              </li>
            </ul>
          </div>
        </div>

        <p aria-hidden="true" className="display mt-20 select-none whitespace-nowrap text-[15.5vw] leading-[0.8] text-bg-3 md:mt-28 xl:text-[13.4rem]">
          AVINASH<span className="text-accent/30">.</span>
        </p>

        <div className="note flex flex-col gap-2 border-t border-line py-6 text-[10px] text-dim sm:flex-row sm:justify-between">
          <span>© {year} Avinash Pandey</span>
          <span>Built with React · Vite · Tailwind · Motion</span>
          <a href="#home" className="ulink text-mute hover:text-ink">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
