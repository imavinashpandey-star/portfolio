import { ArrowUpRight, Mail } from 'lucide-react';
import { links } from '../data/profile';
import { SectionHeader } from '../components/SectionHeader';
import { Reveal } from '../components/Reveal';
import { GitHubMark } from '../components/GitHubMark';
import { LinkedInMark } from '../components/LinkedInMark';

const channels = [
  { label: 'GitHub', value: `github.com/${links.githubHandle}`, href: links.github, Icon: GitHubMark, external: true },
  { label: 'LinkedIn', value: 'in/avinash-pandey', href: links.linkedin, Icon: LinkedInMark, external: true },
  ...(links.email ? [{ label: 'Email', value: links.email, href: `mailto:${links.email}`, Icon: Mail, external: false }] : []),
];

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden py-24 md:py-40">
      <div className="shell">
        <SectionHeader id="contact-title" index="07" label="Contact" title="Let's connect and create." />

        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="max-w-md font-display text-xl leading-snug tracking-[-0.01em] text-ink md:text-2xl">
              Always interested in meeting developers, exchanging ideas, learning new things and exploring interesting projects.
            </p>
            <p className="note mt-6 text-[10px] text-dim">Best reached on LinkedIn</p>
          </Reveal>

          <ul className="border-t border-line lg:col-span-8">
            {channels.map(({ label, value, href, Icon, external }, i) => (
              <li key={label} className="border-b border-line">
                <Reveal delay={i * 0.06}>
                  <a
                    href={href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="group relative flex items-center gap-4 overflow-hidden py-7 md:gap-8 md:py-10"
                  >
                    <span aria-hidden="true" className="absolute inset-0 translate-y-full bg-ink transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0" />
                    <span className="relative font-mono text-xs text-dim transition-colors group-hover:text-bg/50 md:pl-4">0{i + 1}</span>
                    <span className="relative flex min-w-0 flex-1 flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-6">
                      <span className="display flex items-center gap-3 text-[clamp(2.4rem,6vw,5rem)] transition-colors group-hover:text-bg">
                        <Icon className="size-6 shrink-0 md:size-9" />
                        {label}
                      </span>
                      <span className="truncate font-mono text-[12px] text-mute transition-colors group-hover:text-bg/70">{value}</span>
                    </span>
                    <ArrowUpRight className="relative size-7 shrink-0 transition-all duration-500 group-hover:rotate-45 group-hover:text-bg md:mr-4 md:size-10" aria-hidden="true" />
                    {external && <span className="sr-only">(opens in a new tab)</span>}
                  </a>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
