import { repository } from './repository.js';
import { discoverInternships } from '../agents/discoveryAgent.js';
import { scoreInternship } from '../agents/matchingAgent.js';

export async function syncInternshipsForProfile(profile) {
  const discovered = await discoverInternships(profile);
  const saved = [];
  for (const internship of discovered) {
    const value = await repository.upsert(
      'internships',
      { title: internship.title, company: internship.company },
      { title: internship.title, company: internship.company },
      internship
    );
    saved.push(value);
  }
  return saved;
}

export async function regenerateMatches(userId, profile) {
  if (!profile?.resumeText) return [];
  const internships = await syncInternshipsForProfile(profile);
  const matches = [];
  for (const internship of internships) {
    const scored = await scoreInternship(profile, internship);
    matches.push(await repository.upsert(
      'matches',
      { userId: String(userId), internshipId: String(internship._id) },
      { userId, internshipId: internship._id },
      { userId, internshipId: internship._id, ...scored }
    ));
  }
  return matches.sort((a, b) => b.score - a.score);
}
