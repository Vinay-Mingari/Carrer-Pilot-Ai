import { repository } from '../services/repository.js';
import { regenerateMatches } from '../services/pipelineService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

export const generateMatches = asyncHandler(async (req, res) => {
  const profile = await repository.getOne('profiles', { userId: String(req.user._id) });
  if (!profile) throw httpError(400, 'Add a profile before generating matches.');
  if (!profile.resumeText) throw httpError(400, 'Upload a resume before generating matches.');
  const matches = await regenerateMatches(String(req.user._id), profile);
  res.json({ matches });
});

export const listMatches = asyncHandler(async (req, res) => {
  const matches = await repository.getAll('matches', { userId: String(req.user._id) }, { score: -1 });
  const enriched = [];
  for (const match of matches) enriched.push({ ...match, internship: await repository.getById('internships', String(match.internshipId)) });
  res.json({ matches: enriched.filter((item) => item.internship) });
});
