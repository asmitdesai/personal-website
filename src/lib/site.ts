export const SITE = {
  name: 'Asmit Desai',
  description:
    'Cybersecurity engineer intern at SecPod and student at PES University. Detection engineering, application security and malware analysis.',
  // Set NEXT_PUBLIC_SITE_URL in the environment for absolute URLs (RSS, metadata).
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://asmitdesai.dev').replace(/\/$/, ''),
};

export const LINKS = [
  { label: 'GitHub', href: 'https://github.com/asmitdesai' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/asmit-desai-858668230/' },
  { label: 'TryHackMe', href: 'https://tryhackme.com/p/asmitdesai02' },
];
