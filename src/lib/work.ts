// Project facts, taken from each repository's README. Update when a release changes them.

export interface Project {
  name: string;
  href: string;
  repo: string;
  status: string;
  summary: string;
  detail: string;
  stack: string[];
}

export const UBUNTILS = {
  slug: 'ubuntils',
  version: '2.3',
  rules: 17,
  mechanisms: 8,
  before: 1243,
  after: 13,
  repo: 'https://github.com/asmitdesai/ubuntils',
};

export const PROJECTS: Project[] = [
  {
    name: 'AgentEDR',
    href: 'https://github.com/asmitdesai/AgentEDR',
    repo: 'https://github.com/asmitdesai/AgentEDR',
    status: 'Early development',
    summary: 'Detects hijacked AI coding agents from inside the Linux kernel.',
    detail:
      'Ties each process to the agent session that caused it, so an agent following an injected prompt can be told apart from one that is just busy. Session tracking works today; detection rules come next.',
    stack: ['C', 'eBPF', 'Linux'],
  },
  {
    name: 'qdaycheck',
    href: 'https://github.com/asmitdesai/qdaycheck',
    repo: 'https://github.com/asmitdesai/qdaycheck',
    status: 'Early development',
    summary: 'Shows what a quantum computer would break on a machine, and how to fix it.',
    detail:
      'Reads OpenSSH versions, allowed key exchanges and every SSH key on disk. Runs offline, changes nothing, and exports a cryptographic bill of materials.',
    stack: ['Python', 'SSH', 'CycloneDX'],
  },
  {
    name: 'Velociraptor threat hunting',
    href: 'https://github.com/asmitdesai/velociraptor-threat-hunting',
    repo: 'https://github.com/asmitdesai/velociraptor-threat-hunting',
    status: 'Complete',
    summary: 'A home lab for hunting attackers across Windows endpoints.',
    detail:
      'Five custom VQL artifacts and written reports for four hunts, each mapped to MITRE ATT&CK. The hunts caught encoded PowerShell and a least-privilege violation.',
    stack: ['Velociraptor', 'VQL', 'Windows'],
  },
];

export const PIPELINE = [
  { tool: 'Endpoint protection', does: 'Spots something on a machine and sends the event on.' },
  { tool: 'SIEM', does: 'Takes it in with every other log source and raises the alert.' },
  { tool: 'Automation', does: 'Pulls out the indicators of compromise and writes a report.' },
  { tool: 'Ticketing', does: 'Opens an incident, ready to triage.' },
  { tool: 'Team chat', does: 'Tells the team, with the details on a card.' },
];

// SecPod internship. Keep this generic: no product names, internal tool names or vendors.
// `highlight` is the short version shown on the home page.
export const SECPOD = {
  role: 'Cybersecurity engineer intern, Infosec team',
  dates: 'June to July 2025, and June 2026 to now',
  areas: [
    {
      name: 'Detection engineering',
      highlight:
        'I own the internal SIEM. I tuned 20+ rules to cut false positives by 30%, and wrote 40+ more for cloud and identity logs.',
      work: [
        'Own the internal SIEM, including upgrades, sizing and log migrations.',
        'Built a pipeline that enriches alerts with threat intelligence and endpoint data. Tuning 20+ rules cut false positives by 30%.',
        'Brought in cloud, identity, device and source-control logs, with 40+ custom rules and a dashboard to read them.',
        'Automated the path from an endpoint detection to an incident ticket and a team alert, and triage what comes out.',
        'Built a health monitor that flags log sources and agents that go silent.',
        'Now building impossible-travel detection for sign-ins, based on distance and speed instead of a changed IP.',
      ],
    },
    {
      name: 'Offensive and application security',
      highlight:
        'I run internal penetration tests across web applications, APIs, endpoint agents and containers.',
      work: [
        'Internal penetration tests of web applications, and a design doc that keeps asset discovery passive.',
        'Agent-side security testing in containerised environments.',
        'API security assessments, and dependency vulnerability reviews of production software.',
      ],
    },
    {
      name: 'Malware analysis and release security',
      highlight:
        'I built a scanner that takes apart Windows, Linux and macOS builds and checks them before release.',
      work: [
        'Built a release scanner for Windows, Linux and macOS builds. It lists what is inside, checks dependencies, audits binary hardening and looks for suspicious capabilities.',
        'Wrote a threat model, and remediation reports for executives and developers.',
        'Built a production binary-scanning pipeline that tracks every file and copes with full disks and failed transfers.',
        'Deployed an isolated malware sandbox, and evaluated commercial alternatives.',
      ],
    },
  ],
};

export const PLANS = [
  {
    when: 'Now',
    items: [
      { title: 'AgentEDR telemetry and rules', text: 'Extend tracking to files, network and ptrace, then write the first detections.' },
      { title: 'qdaycheck beyond SSH', text: 'Add TLS, certificates and the system trust store.' },
    ],
  },
  {
    when: 'Next',
    items: [
      { title: 'ubuntils 3.0', text: 'A signed single-file build, ATT&CK IDs on findings, and an independent coverage benchmark.' },
      { title: 'A public benchmark for AgentEDR', text: 'Reproducible attack and benign sessions, so the detection claims can be checked.' },
    ],
  },
  {
    when: 'After that',
    items: [
      { title: 'Safer fixes in ubuntils', text: 'Preserve the evidence first, then repair the machine, so cleaning up never destroys the trail.' },
    ],
  },
];
