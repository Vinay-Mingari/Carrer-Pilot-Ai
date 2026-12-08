import { repository } from '../services/repository.js';
import { syncInternshipsForProfile } from '../services/pipelineService.js';
import { seedInternships } from '../data/seedInternships.js';
import { hasSkillOverlap, relevanceScore } from '../agents/discoveryAgent.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const linkByKey = new Map(seedInternships.map((item) => [`${item.title}::${item.company}`.toLowerCase(), item.applyLink]));

export const listInternships = asyncHandler(async (req, res) => {
  const profile = await repository.getOne('profiles', { userId: String(req.user._id) });
  const all = await repository.getAll('internships');
  const selected = profile && ((profile.skills || []).length || (profile.preferences?.roles || []).length)
    ? all.map((item) => ({ item, score: relevanceScore(profile, item) }))
      .filter(({ item, score }) => score > 0 && (!(profile.skills || []).length || hasSkillOverlap(profile, item)))
      .sort((a, b) => b.score - a.score).slice(0, 10).map(({ item }) => item)
    : all.filter((item) => seedInternships.some((seed) => seed.title === item.title && seed.company === item.company));
  const matches = await repository.getAll('matches', { userId: String(req.user._id) });
  const matchByInternship = new Map(matches.map((item) => [String(item.internshipId), item]));
  const internships = selected.map((item) => ({
    ...item,
    applyLink: linkByKey.get(`${item.title}::${item.company}`.toLowerCase()) || item.applyLink,
    match: matchByInternship.get(String(item._id)) || null
  })).sort((a, b) => new Date(b.postedDate || 0) - new Date(a.postedDate || 0));
  res.json({ internships });
});

export const syncInternships = asyncHandler(async (req, res) => {
  const profile = await repository.getOne('profiles', { userId: String(req.user._id) });
  const internships = await syncInternshipsForProfile(profile);
  res.json({ count: internships.length, internships });
});
