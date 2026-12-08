import { repository } from '../services/repository.js';
import { buildSkillGapReport } from '../agents/skillGapAgent.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

export const getSkillGap = asyncHandler(async (req, res) => {
  const match = await repository.getOne('matches', {
    userId: String(req.user._id),
    internshipId: String(req.params.internshipId)
  });
  if (!match) throw httpError(404, 'Generate a match for this internship to see its skill gaps.');
  res.json({ skillGap: buildSkillGapReport(match) });
});
