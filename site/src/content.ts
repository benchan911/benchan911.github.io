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
  ['Pipeline', 'pipeline'],
  ['Projects', 'projects'],
  ['Expertise', 'expertise'],
  ['Career', 'career'],
  ['Contact', 'contact'],
] as const;

export const role = 'Business Architecture Specialist, moving into data engineering';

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

// Newest first, like `git log`. The lines are drawn in components/Timeline.tsx, which finds rows by id.
export const now = 'git status: 2 branches open, no conflicts so far';
export const career: { id: string; lane: Lane; when: string; label: string; commit: string; title: string; where: string; text?: string }[] = [
  { id: 'specialist', lane: 'work', when: 'December 2025', label: 'Specialist', commit: 'feat: new role, same love of clean test data',
    title: 'Business Architecture Specialist', where: 'Accenture, Singapore',
    text: 'Lead end-to-end functional testing for the Common Services domain, and oversee its test data and environments.' },
  { id: 'masters', lane: 'study', when: 'August 2025', label: 'Master’s', commit: 'git switch -c masters',
    title: 'Started a Master of IT in Business', where: 'Singapore Management University' },
  { id: 'accenture', lane: 'work', when: 'June 2022', label: 'Senior Analyst', commit: 'merge: study into work',
    title: 'Business and Integration Architecture Senior Analyst', where: 'Accenture, Singapore',
    text: 'Led test data management, loaded entity data for integration testing, and guided teams in building reusable automation scripts.' },
  { id: 'graduated', lane: 'study', when: 'March 2022', label: 'Graduated', commit: 'release: v1.0, with honours',
    title: 'Completed BEng (Hons) Computer Engineering', where: 'National University of Singapore',
    text: 'Specialised in the Internet of Things, with a second major in Innovation and Design.' },
  { id: 'start', lane: 'study', when: 'August 2019', label: 'First degree', commit: 'git init',
    title: 'Started Computer Engineering', where: 'National University of Singapore' },
];
