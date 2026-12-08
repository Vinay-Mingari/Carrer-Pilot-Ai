import { knownSkills } from '../utils/text.js';

const make = (title, company, description, skillsRequired, location, applyLink, days = 30) => ({
  title, company, description, skillsRequired, location, applyLink,
  source: 'CareerPilot curated',
  deadline: new Date(Date.now() + days * 86400000),
  postedDate: new Date(),
  embedding: []
});

export const seedInternships = [
  make('Frontend Engineering Intern', 'NovaLearn',
    'Build accessible learning experiences with React, JavaScript and modern CSS alongside a product engineering team.',
    ['javascript', 'react', 'html', 'css', 'git'], 'Remote',
    'https://internshala.com/internship/detail/frontend-development-internship-at-novalearn'),
  make('Backend Developer Intern', 'SkillBridge Labs',
    'Create reliable REST API services using Node.js, Express and MongoDB. Collaborate on testing and developer tooling.',
    ['javascript', 'node.js', 'express', 'mongodb', 'rest api'], 'Bengaluru, India',
    'https://www.linkedin.com/jobs/search/?keywords=SkillBridge%20Labs%20Backend%20Intern'),
  make('AI Product Intern', 'CareerCraft AI',
    'Support AI product discovery, user research and data-informed product decisions with a cross-functional team.',
    ['product management', 'communication', 'data analysis', 'problem solving'], 'Remote',
    'https://internshala.com/internship/detail/ai-product-internship-at-careercraft-ai'),
  make('Full Stack MERN Intern', 'ApplyFlow',
    'Ship user-facing features across a React frontend and Node.js, Express and MongoDB services.',
    ['javascript', 'react', 'node.js', 'mongodb', 'express', 'git'], 'Remote',
    'https://www.linkedin.com/jobs/search/?keywords=ApplyFlow%20MERN%20Intern'),
  make('UX Research Intern', 'MapleWorks',
    'Assist with usability studies, Figma prototypes and clear communication of research insights.',
    ['figma', 'ui/ux', 'communication', 'problem solving'], 'Pune, India',
    'https://internshala.com/internship/detail/ux-research-internship-at-mapleworks')
];

export { knownSkills };
