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
  { tool: 'Bitdefender GravityZone', does: 'Spots something on an endpoint and sends the event on.' },
  { tool: 'Wazuh', does: 'Takes it in with every other log source and raises the alert.' },
  { tool: 'Shuffle', does: 'Pulls out the indicators of compromise and writes a PDF report.' },
  { tool: 'Jira', does: 'Opens an incident, ready to triage.' },
  { tool: 'Microsoft Teams', does: 'Tells the team, with the details on a card.' },
];

// SecPod internship, from the resume. `highlights` is the short version shown on the home page.
export const SECPOD = {
  role: 'Cybersecurity engineer intern, Infosec team',
  dates: 'June to July 2025, and June 2026 to now',
  areas: [
    {
      name: 'Detection engineering',
      highlight:
        'I own the company’s internal Wazuh SIEM. I tuned 20+ rules to cut false positives by 30%, and wrote 40+ more for cloud and identity logs.',
      work: [
        'Own the internal Wazuh SIEM, including its upgrade, indexer sizing and firewall log migration.',
        'Joined Wazuh, MISP, VirusTotal and Velociraptor into one enrichment pipeline, with three Shuffle workflows. Tuning 20+ rules cut false positives by 30%.',
        'Brought in logs from Cloudflare, GitHub, Microsoft Purview, Office 365, Entra ID and Intune, with 40+ custom rules and a 71-panel OpenSearch dashboard.',
        'Automated the path from a Bitdefender GravityZone detection to a Jira incident and a Teams alert, and triage what comes out.',
        'Built SOC Pulse, a read-only monitor with a React dashboard that flags log sources, agents and pollers that go silent.',
        'Now building impossible-travel detection for Office 365 sign-ins, based on distance and speed instead of a changed IP.',
      ],
    },
    {
      name: 'Offensive and application security',
      highlight:
        'I run internal penetration tests of the Saner products, from the web platform to the container security agent on Kubernetes.',
      work: [
        'Internal penetration tests of the Saner Platform and Saner EASM. For EASM I also wrote the design doc that keeps discovery passive.',
        'Agent-side testing of Saner COSP, the container security product, on Kubernetes.',
        'API security assessment of the SCAP repository with Burp Suite, and dependency vulnerability reviews of the community platform and the production stack.',
      ],
    },
    {
      name: 'Malware analysis and release security',
      highlight:
        'I built agentscan, which takes apart Windows, Linux and macOS agent builds and checks them before release.',
      work: [
        'Built agentscan, a release scanner for Windows, Linux and macOS agent builds. It generates SBOMs, checks dependencies, audits binary hardening and runs capa, alongside a threat model and remediation reports.',
        'Built a production binary-scanning pipeline that tracks every file and copes with full disks and failed transfers.',
        'Deployed an isolated CAPEv2 malware sandbox on Proxmox, and evaluated VMRay and ANY.RUN.',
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
