import { seedInternships } from './seedInternships.js';

const add = (title, company, description, skillsRequired, location = 'Remote', slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-')) => ({
  title, company, description, skillsRequired, location,
  applyLink: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(`${company} ${title}`)}`,
  source: 'CareerPilot curated',
  deadline: new Date(Date.now() + 30 * 86400000),
  postedDate: new Date(),
  embedding: []
});

export const internshipCatalog = [
  ...seedInternships,
  add('React UI Developer Intern', 'BrightPath Studio',
    'Create responsive React interfaces with JavaScript, HTML, CSS and Tailwind, working closely with designers.', ['javascript', 'react', 'html', 'css', 'tailwind', 'figma']),
  add('Node.js API Intern', 'Northstar Systems',
    'Help deliver REST API endpoints and automated tests using Node.js, Express, MongoDB and Git.', ['javascript', 'node.js', 'express', 'rest api', 'mongodb', 'testing']),
  add('Web Application Intern', 'Pixel Harbor',
    'Build full-stack web application features with React, JavaScript and cloud-hosted services.', ['javascript', 'react', 'node.js', 'git']),
  add('Product Operations Intern', 'Orbit Product Co.',
    'Coordinate product feedback, analyze user trends and communicate findings to engineering and design.', ['product management', 'data analysis', 'communication', 'problem solving']),
  add('Python Data Analyst Intern', 'SignalWorks',
    'Prepare datasets and communicate practical insights using Python and data analysis workflows.', ['python', 'data analysis', 'sql', 'communication']),
  add('Machine Learning Intern', 'DeepField Research',
    'Prototype machine learning models and evaluate data pipelines for applied research projects.', ['python', 'machine learning', 'data analysis']),
  add('Cloud Engineering Intern', 'SkyLayer Cloud',
    'Support AWS infrastructure and Docker-based deployments for distributed services.', ['aws', 'docker']),
  add('QA Automation Intern', 'QualityLoop',
    'Build practical test coverage and improve web application quality with JavaScript and testing tools.', ['javascript', 'testing', 'react', 'problem solving']),
  add('UI Design Intern', 'Form & Function',
    'Create Figma prototypes and accessible design systems for responsive digital products.', ['figma', 'ui/ux', 'communication']),
  add('Junior Full Stack Intern', 'OpenCanvas',
    'Work across React, Node.js and MongoDB to release end-to-end product improvements.', ['javascript', 'react', 'node.js', 'mongodb', 'git'])
];
