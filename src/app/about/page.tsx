import type { Metadata } from 'next';
import Link from 'next/link';
import { getThmStats, THM_USERNAME } from '@/lib/thm';
import { personJsonLd } from '@/lib/seo';
import { SECPOD } from '@/lib/work';
import { PageHeader } from '@/components/ui/PageHeader';

export const metadata: Metadata = { title: 'About' };

// Refresh THM stats hourly.
export const revalidate = 3600;

const EXPERIENCE = [
  {
    where: 'Layer8, PES University’s cybersecurity club',
    role: 'Technical member',
    text: 'Co-organised two CTF competitions and wrote challenges in web exploitation, reverse engineering, SQL injection, DNS exfiltration and network forensics.',
  },
  {
    where: 'PES University, Bengaluru',
    role: 'BTech, Computer Science and Engineering, 2023 to now',
    text: 'Coursework in information and network security, digital forensics and incident response, operating systems and machine learning. My capstone team is classifying thyroid cancer subtypes from DNA methylation and tissue images.',
  },
];

const SKILLS = [
  { category: 'Detection', items: 'Wazuh, OpenSearch, Sigma, MISP, VirusTotal, Shuffle, TheHive, Bitdefender GravityZone' },
  { category: 'Forensics and response', items: 'Velociraptor, Volatility, Wireshark, tcpdump, Scapy' },
  { category: 'Offensive', items: 'Burp Suite, Ghidra, Metasploit, Nmap, SQLmap' },
  { category: 'Malware and release security', items: 'CAPEv2, capa, blint, checksec, OWASP dep-scan, Trivy' },
  { category: 'Building', items: 'Python, SQL, C, TypeScript, React, eBPF' },
  { category: 'Infrastructure', items: 'Linux, Kubernetes, Docker, Proxmox, GitLab, HashiCorp Vault, Microsoft Graph' },
];

const CERTIFICATIONS = [
  { name: 'Google Cybersecurity Certificate', detail: 'Coursera' },
  { name: 'TryHackMe SEC1', detail: 'Score: 460' },
  { name: 'TryHackMe Red Teaming', detail: 'Learning path' },
];

export default async function AboutPage() {
  const thm = await getThmStats();

  return (
    <main className="wrap page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd() }} />
      <PageHeader
        title="I study security, and build tools for it."
        subtitle="I’m Asmit Desai, a cybersecurity engineer intern at SecPod and a computer science student in Bengaluru. I work on detection engineering, application security and malware analysis, and I write CTF challenges."
      />
      <p className="-mt-6 mb-20 flex flex-wrap gap-x-7 gap-y-2">
        <Link href="/projects" className="link">See my work</Link>
        <Link href="/#plans" className="link">What I&apos;m doing next</Link>
      </p>

      <section aria-labelledby="experience">
        <h2 id="experience" className="section-title">Experience</h2>
        <div data-secpod className="border-t border-border py-8">
          <h3 className="text-[1.25rem] font-medium">SecPod</h3>
          <p className="mt-1 text-muted">{SECPOD.role}</p>
          <p className="text-muted">{SECPOD.dates}</p>
          {SECPOD.areas.map(({ name, work }) => (
            <div key={name} className="mt-10 grid gap-x-12 gap-y-4 md:grid-cols-2">
              <h4 className="text-[1.125rem] font-medium">{name}</h4>
              <ul className="grid gap-4 text-fg-2">
                {work.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          ))}
        </div>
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

      <section data-certifications aria-labelledby="certifications" className="mt-20">
        <h2 id="certifications" className="section-title">Certifications</h2>
        <dl className="grid gap-x-12 border-t border-border md:grid-cols-3">
          {CERTIFICATIONS.map(({ name, detail }) => (
            <div key={name} className="pt-8">
              <dt className="font-medium">{name}</dt>
              <dd className="mt-1 text-fg-2">{detail}</dd>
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
