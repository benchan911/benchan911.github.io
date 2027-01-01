// All the words on the site live here.

import azure from './logos/azure.svg';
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
  ['History', 'history'],
  ['Contact', 'contact'],
] as const;

export const role = 'Business Architecture Specialist, moving into data engineering';

// What the digital twin says. These are fixed replies, not AI.
export const twin = {
  hello: 'Hi, I’m Benjamin’s digital twin. Ask me something!',
  answers: [
    ['What do you do?', 'I’m a Business Architecture Specialist at Accenture. I lead functional testing and look after test data.'],
    ['What are you studying?', 'A Master of IT in Business at SMU, plus Azure data engineering and Power BI.'],
    ['How do I reach you?', `Email ${links.email}, or find me on LinkedIn.`],
  ],
};

export type Art = 'weather' | 'groups' | 'services';

export const projects: {
  title: string; art: Art; url: string; meta: string; summary: string; steps: string[]; tools: string[];
}[] = [
  {
    title: 'Weather nowcasting from live sensor data',
    art: 'weather',
    url: 'https://github.com/Benchan911/cs3237_weather_nowcasting',
    meta: 'Team of four, National University of Singapore, 2020',
    summary: 'Predicts rain in Singapore one hour ahead. The team reported 90.4% precision and 90.4% recall on test data.',
    steps: [
      'SensorTag readings arrive through an MQTT broker on a Raspberry Pi',
      'Hourly readings are kept in MongoDB',
      'WeatherAPI fills in what the sensor can’t measure, and radar images are added',
      'An LSTM reads the sensor data and a CNN reads the radar',
    ],
    tools: ['Python', 'MQTT', 'MongoDB', 'TensorFlow'],
  },
  {
    title: 'Fren-Z: grouping students by interest',
    art: 'groups',
    url: 'https://github.com/Benchan911/Fren-Z',
    meta: 'Makerthon 2022',
    summary: 'A notebook that turns a list of people and their interests into friendship groups of four to six.',
    steps: [
      'Read each person’s top three interests from a CSV',
      'Encode them against 12 interest categories',
      'Cluster with constrained k-means, so no group is too small or too large',
      'Export the groups and chart what each has in common',
    ],
    tools: ['Python', 'NumPy', 'k-means', 'seaborn'],
  },
  {
    title: 'CarePets: documenting four services',
    art: 'services',
    url: 'https://github.com/Benchan911/PetStore',
    meta: 'Team project, 2026',
    summary: 'A marketplace that matches pet owners with caretakers. I wrote the OpenAPI specification for the backend.',
    steps: [
      'One nginx gateway receives every request',
      'Four Flask services handle sign-in, users, pets and bookings',
      'Postgres, hosted on Supabase, holds the data',
      'The OpenAPI file describes the backend API in one place',
    ],
    tools: ['Python', 'OpenAPI', 'Postgres', 'Docker'],
  },
];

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

export const certifications = [
  { name: 'Associate Data Practitioner', by: 'Google Cloud', logo: googleCloud },
  { name: 'Azure Data Fundamentals', by: 'Microsoft, DP-900', logo: azure },
  { name: 'Azure AI Fundamentals', by: 'Microsoft, AI-900', logo: azure },
  { name: 'Power Platform Fundamentals', by: 'Microsoft, PL-900', logo: microsoft },
];

export type Lane = 'work' | 'study';

// Newest first, like `git log`. The lines are drawn in components/Timeline.tsx, which finds rows by id.
export const history: { id: string; lanes: Lane[]; when: string; commit: string; title: string; where: string; text?: string }[] = [
  { id: 'now', lanes: ['work', 'study'], when: 'Now', commit: 'git status: 2 branches open, no conflicts so far',
    title: 'Working and studying in parallel', where: 'Accenture and Singapore Management University' },
  { id: 'specialist', lanes: ['work'], when: 'December 2025', commit: 'feat: new role, same love of clean test data',
    title: 'Business Architecture Specialist', where: 'Accenture, Singapore',
    text: 'Lead end-to-end functional testing for the Common Services domain, and oversee its test data and environments.' },
  { id: 'masters', lanes: ['study'], when: 'August 2025', commit: 'git switch -c masters',
    title: 'Started a Master of IT in Business', where: 'Singapore Management University' },
  { id: 'accenture', lanes: ['work'], when: 'June 2022', commit: 'merge: study into work',
    title: 'Business and Integration Architecture Senior Analyst', where: 'Accenture, Singapore',
    text: 'Led test data management, loaded entity data for integration testing, and guided teams in building reusable automation scripts.' },
  { id: 'graduated', lanes: ['study'], when: 'March 2022', commit: 'release: v1.0, with honours',
    title: 'Completed BEng (Hons) Computer Engineering', where: 'National University of Singapore',
    text: 'Specialised in the Internet of Things, with a second major in Innovation and Design.' },
  { id: 'start', lanes: ['study'], when: 'August 2019', commit: 'git init',
    title: 'Started Computer Engineering', where: 'National University of Singapore' },
];
