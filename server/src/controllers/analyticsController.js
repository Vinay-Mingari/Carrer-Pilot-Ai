import { repository } from '../services/repository.js';
import { buildAnalytics } from '../agents/feedbackAgent.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAnalytics = asyncHandler(async (req, res) => {
  const userId = String(req.user._id);
  const [applications, matches, internships, profile] = await Promise.all([
    repository.getAll('applications', { userId }),
    repository.getAll('matches', { userId }),
    repository.getAll('internships'),
    repository.getOne('profiles', { userId })
  ]);
  res.json({ analytics: buildAnalytics({ applications, matches, internships, profile: profile || {} }) });
});
