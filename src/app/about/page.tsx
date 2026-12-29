import type { Metadata } from 'next';
import Link from 'next/link';
import { getThmStats, THM_USERNAME } from '@/lib/thm';
import { personJsonLd } from '@/lib/seo';
import { PageHeader } from '@/components/ui/PageHeader';

export const metadata: Metadata = { title: 'About' };

// Refresh THM stats hourly.
export const revalidate = 3600;

const EXPERIENCE = [
  {
    where: 'SecPod Technologies',
    role: 'Cybersecurity engineer intern, eight weeks',
    text: 'Built a detection and enrichment pipeline joining Wazuh, MISP, VirusTotal, Velociraptor and Shuffle, from log collection to an enriched alert.',
  },
  {
    where: 'PES University Cybersecurity Club',
    role: 'Technical member',
    text: 'Co-organised two CTF competitions and wrote challenges in web exploitation, reverse engineering, SQL injection, DNS exfiltration and network forensics.',
  },
  {
    where: 'PES University, Bengaluru',
    role: 'BTech, Computer Science',
    text: 'My capstone team is classifying thyroid cancer subtypes from DNA methylation and tissue images.',
  },
];

const SKILLS = [
  { category: 'Detection', items: 'Wazuh, Sigma, MISP, Shuffle, VirusTotal' },
  { category: 'Forensics and response', items: 'Velociraptor, Volatility, Wireshark, tcpdump' },
  { category: 'Offensive', items: 'Burp Suite, Ghidra, Metasploit, Nmap, SQLmap' },
  { category: 'Building', items: 'Python, TypeScript, C, eBPF, Docker, Linux' },
];

export default async function AboutPage() {
  const thm = await getThmStats();

  return (
    <main className="wrap page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd() }} />
      <PageHeader
        title="I study security, and build tools for it."
        subtitle="I’m Asmit Desai, a security engineering student in Bengaluru. I work on threat detection and incident response, and I play CTFs and write challenges for them."
      />
      <p className="-mt-6 mb-20 flex flex-wrap gap-x-7 gap-y-2">
        <Link href="/projects" className="link">See my work</Link>
        <Link href="/#plans" className="link">What I&apos;m doing next</Link>
      </p>

      <section aria-labelledby="experience">
        <h2 id="experience" className="section-title">Experience</h2>
        {EXPERIENCE.map(({ where, role, text }) => (
          <div key={where} className="grid gap-x-12 gap-y-2 border-t border-border py-8 md:grid-cols-2">
            <div>
              <h3 className="text-[1.25rem] font-medium">{where}</h3>
              <p className="mt-1 text-muted">{role}</p>
            </div>
            <p className="text-fg-2">{text}</p>
          </div>
        ))}
      </section>

      <section data-skills aria-labelledby="skills" className="mt-20">
        <h2 id="skills" className="section-title">Tools I use</h2>
        <dl className="grid gap-x-12 border-t border-border md:grid-cols-2">
          {SKILLS.map(({ category, items }) => (
            <div key={category} className="pt-8">
              <dt className="font-medium">{category}</dt>
              <dd className="mt-1 text-fg-2">{items}</dd>
            </div>
          ))}
        </dl>
      </section>

      {(thm.rank !== null || thm.points !== null) && (
        <section aria-labelledby="thm" className="mt-20">
          <h2 id="thm" className="section-title">TryHackMe</h2>
          <p className="border-t border-border pt-8 text-fg-2">
            {thm.rank !== null && <>Ranked #{thm.rank.toLocaleString('en-US')} worldwide. </>}
            {thm.points !== null && <>{thm.points.toLocaleString('en-US')} points. </>}
            <a href={`https://tryhackme.com/p/${THM_USERNAME}`} target="_blank" rel="noopener noreferrer" className="link">View profile</a>
          </p>
        </section>
      )}
    </main>
  );
}
