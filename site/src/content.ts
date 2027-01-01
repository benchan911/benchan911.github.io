// All the words on the site live here.

import accenture from './logos/accenture.svg';
import azure from './logos/azure.svg';
import claude from './logos/claude.svg';
import googleCloud from './logos/google-cloud.svg';
import microsoft from './logos/microsoft.svg';

export const links = {
  github: 'https://github.com/Benchan911',
  linkedin: 'https://www.linkedin.com/in/benjamin-b-chan/',
  email: 'benjamin.b.chan.learn@outlook.com',
  dataset: 'https://github.com/Benchan911/Dataset',
};

export const nav = [
  ['Profile', 'profile'],
  ['Projects', 'projects'],
  ['Expertise', 'expertise'],
  ['Career', 'career'],
  ['Contact', 'contact'],
] as const;

export const role = 'Business Architecture Specialist, moving into data engineering';

export const profile =
  'Techno-functional Business Analyst with expertise in scoping and delivering scalable solutions across cloud and data-driven environments. Experienced in supporting cloud migration projects within co-existing architectures, ensuring alignment of data, systems, and testing strategies. Strong in building sustainable execution plans that improve efficiency, reduce risk, and enable consistent delivery across domains. Currently advancing capabilities in Azure Data Engineering and Power BI to bridge business strategy with data-driven insights.';

export type Art = 'weather' | 'groups' | 'services';

// Empty for now. Each project added here becomes a card, and its tools become filters.
// The first three, written out in full, are in the Git history at commit 853c4d2.
export const projects: {
  title: string; art: Art; url: string; meta: string; summary: string; steps: string[]; tools: string[];
}[] = [];

export const expertise = [
  {
    title: 'Test data and loading',
    text: 'At Accenture I oversee test data and environments, including automated data loading and AI-assisted validation.',
    chips: ['Test data management', 'Data loading', 'Postman', 'Data validation'],
  },
  {
    title: 'Data structures and integration',
    text: 'I have aligned database structures for microservices integration, and agreed baseline code tables that keep data consistent across domains.',
    chips: ['SQL', 'Microservices', 'Code tables', 'Requirements'],
  },
  {
    title: 'Learning now',
    text: 'I am studying Azure data engineering and Power BI, alongside a Master of IT in Business.',
    chips: ['Azure data engineering', 'Power BI'],
  },
];

// Issuer, then the exam code where the certification has one.
export const certifications = [
  { name: 'Claude Certified Associate, Foundations', by: 'Anthropic, CCAO-F', logo: claude },
  { name: 'AI Business Professional', by: 'Microsoft, AB-730', logo: microsoft },
  { name: 'Reinvention with Agentic AI', by: 'Accenture', logo: accenture },
  { name: 'Associate Data Practitioner', by: 'Google Cloud', logo: googleCloud },
  { name: 'Azure Data Fundamentals', by: 'Microsoft, DP-900', logo: azure },
  { name: 'Azure AI Fundamentals', by: 'Microsoft, AI-900', logo: azure },
  { name: 'Power Platform Fundamentals', by: 'Microsoft, PL-900', logo: microsoft },
];

export type Lane = 'work' | 'study';

// Newest first. The lines are drawn in components/Timeline.tsx, which finds entries by id.
export const career: { id: string; lane: Lane; when: string; label: string; since: string; title: string; where: string; points?: string[] }[] = [
  { id: 'specialist', lane: 'work', when: 'December 2025 to present', label: 'Specialist', since: 'December 2025',
    title: 'Business Architecture Specialist, Engineering Management', where: 'Accenture, Singapore',
    points: [
      'Lead end-to-end test delivery for large-scale transformation programmes, across SIT, UAT and ORT',
      'Track progress, risks, dependencies and quality metrics, so stakeholders can make informed release decisions',
      'Automate reporting, and explore AI-enabled workflows with Azure DevOps data and Copilot',
    ] },
  { id: 'masters', lane: 'study', when: 'August 2025 to present', label: 'Master’s', since: 'August 2025',
    title: 'Master of IT in Business', where: 'Singapore Management University' },
  { id: 'senior', lane: 'work', when: 'December 2023 to November 2025', label: 'Senior Analyst', since: 'December 2023',
    title: 'Business and Integration Architecture Senior Analyst', where: 'Accenture, Singapore',
    points: [
      'Techno-functional Domain Test Lead, from November 2024',
      'Test Governance and Business Data Analyst, March to October 2024',
      'Data Governance and Techno-functional Business Analyst, January to March 2024',
    ] },
  { id: 'analyst', lane: 'work', when: 'July 2022 to November 2023', label: 'Analyst', since: 'July 2022',
    title: 'Business and Integration Architecture Analyst', where: 'Accenture, Singapore',
    points: [
      'Managed how a new cloud system and a legacy system ran side by side, using data analysis to find gaps and risks early',
      'Built reports on bug counts and test execution to support the Test Lead',
      'Top performer in the SEA Core Analyst School, November 2022',
    ] },
  { id: 'graduated', lane: 'study', when: 'March 2022', label: 'Graduated', since: 'March 2022',
    title: 'Completed BEng (Hons) Computer Engineering', where: 'National University of Singapore',
    points: ['Specialised in the Internet of Things, with a second major in Innovation and Design'] },
  { id: 'start', lane: 'study', when: 'August 2019', label: 'First degree', since: 'August 2019',
    title: 'Started Computer Engineering', where: 'National University of Singapore' },
];
