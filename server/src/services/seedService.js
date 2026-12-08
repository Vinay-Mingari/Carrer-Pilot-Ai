import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { dbState } from '../config/db.js';
import { seedInternships } from '../data/seedInternships.js';
import { repository } from './repository.js';

const demoResume = `ALEX MORGAN
alex.morgan@example.org | Bengaluru, India

SUMMARY
Computer science student building thoughtful web products with JavaScript and React.

SKILLS
JavaScript, React, Node.js, MongoDB, Git, HTML, Communication, Problem Solving

PROJECTS
Built a responsive volunteer scheduling application using React and Node.js.
Developed a REST API with MongoDB persistence and documented test cases.

EXPERIENCE
Frontend Intern, Community Learning Lab — shipped accessible React interfaces.

EDUCATION
BSc Computer Science, North Valley University`;

async function seedInternshipRecords() {
  for (const internship of seedInternships) {
    await repository.upsert(
      'internships',
      { title: internship.title, company: internship.company },
      { title: internship.title, company: internship.company },
      internship
    );
  }
}

export async function seedDemoUser() {
  const email = 'demo@careerpilot.ai';
  let user = await repository.getOne('users', { email });
  if (!user) {
    user = await repository.create('users', {
      name: 'Alex Morgan',
      email,
      password: await bcrypt.hash('Password@123', 12)
    });
  }
  const existing = await repository.getOne('profiles', { userId: String(user._id) });
  if (!existing) {
    await repository.create('profiles', {
      userId: user._id,
      skills: ['javascript', 'react', 'node.js', 'mongodb', 'git', 'html', 'communication', 'problem solving'],
      projects: ['Built a responsive volunteer scheduling application using React and Node.js.', 'Developed a REST API with MongoDB persistence and documented test cases.'],
      experience: ['Frontend Intern, Community Learning Lab — shipped accessible React interfaces.'],
      education: ['BSc Computer Science, North Valley University'],
      preferences: { roles: ['frontend', 'mern', 'ai product'], location: 'Remote', workMode: 'Remote', stipendRange: '' },
      resumeText: demoResume,
      embedding: []
    });
  }
  return user;
}

export async function seedInitialData() {
  if (dbState.mode === 'memory') {
    await seedInternshipRecords();
    await seedDemoUser();
  } else if (env.seedSampleData) {
    await seedInternshipRecords();
  }
}
