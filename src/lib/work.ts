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
      'Five custom VQL artifacts and written reports for four hunts, each mapped to MITRE ATT&CK.',
    stack: ['Velociraptor', 'VQL', 'Windows'],
  },
];

export const PIPELINE = [
  { tool: 'Wazuh', does: 'Collects logs from Linux and Windows endpoints and raises the alert.' },
  { tool: 'Shuffle', does: 'Picks the alert up and pulls out the hashes, IPs and filenames.' },
  { tool: 'MISP and VirusTotal', does: 'Check each one against known threats.' },
  { tool: 'Slack and email', does: 'Notify an analyst, only when there is a match.' },
  { tool: 'Velociraptor', does: 'Lets them query the endpoint and see what happened.' },
];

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
