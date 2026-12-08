import bcrypt from 'bcryptjs';
import { connectDatabase } from '../src/config/db.js';
import { repository } from '../src/services/repository.js';
import { seedInternships } from '../src/data/seedInternships.js';

const resumeText = `JAMIE RIVERA
jamie.rivera@example.org | Remote

SUMMARY
Computer science student building web products with JavaScript, React and Node.js.

SKILLS
JavaScript, React, Node.js, MongoDB, Git, HTML, Communication, Problem Solving

PROJECTS
Built a responsive volunteer platform with React and MongoDB.
Developed a Node.js service for event registration.

EDUCATION
Bachelor of Computer Science, Example State University`;

await connectDatabase();
const email = 'demo@careerpilot.ai';
const user = await repository.upsert(
  'users',
  { email },
  { email },
  { name: 'Jamie Rivera', email, password: await bcrypt.hash('Demo@12345', 12) }
);
await repository.upsert(
  'profiles',
  { userId: String(user._id) },
  { userId: user._id },
  {
    userId: user._id,
    skills: ['javascript', 'react', 'node.js', 'mongodb', 'git', 'html', 'communication', 'problem solving'],
    projects: ['Built a responsive volunteer platform with React and MongoDB.', 'Developed a Node.js service for event registration.'],
    experience: [],
    education: ['Bachelor of Computer Science, Example State University'],
    preferences: { roles: ['frontend', 'mern', 'ai product'], location: 'Remote', workMode: 'Remote', stipendRange: '' },
    resumeText,
    embedding: []
  }
);
for (const internship of seedInternships) {
  await repository.upsert('internships', { title: internship.title, company: internship.company }, { title: internship.title, company: internship.company }, internship);
}
await Promise.all(['matches', 'applications', 'resumeVersions', 'notifications'].map((collection) =>
  repository.deleteWhere(collection, { userId: String(user._id) })));
console.log(`Demo account seeded: ${email}`);
process.exit(0);
