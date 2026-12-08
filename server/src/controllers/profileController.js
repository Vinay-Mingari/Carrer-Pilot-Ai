import { repository } from '../services/repository.js';
import { parseResume } from '../agents/profileAgent.js';
import { syncInternshipsForProfile } from '../services/pipelineService.js';
import { summarizeText, parseListInput } from '../utils/text.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

const emptyPreferences = { roles: [], location: '', workMode: '', stipendRange: '' };

export const getProfile = asyncHandler(async (req, res) => {
  const profile = await repository.getOne('profiles', { userId: String(req.user._id) });
  res.json({ profile });
});

export const getHistory = asyncHandler(async (req, res) => {
  const history = await repository.getAll('resumeHistory', { userId: String(req.user._id) }, { createdAt: -1 });
  res.json({ history });
});

export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file || req.file.mimetype !== 'application/pdf') throw httpError(400, 'Upload a PDF resume.');
  let parsed;
  try {
    parsed = await parseResume(req.file.buffer);
    if (!parsed.resumeText || parsed.resumeText.trim().length < 30) throw new Error('Resume text is too short.');
  } catch (error) {
    throw httpError(422, error.message || 'The resume could not be read. Upload a text-based PDF.');
  }

  const userId = String(req.user._id);
  const previous = await repository.getOne('profiles', { userId });
  if (previous?.resumeText) {
    const matches = await repository.getAll('matches', { userId }, { score: -1 });
    const resumeVersions = await repository.getAll('resumeVersions', { userId });
    const topMatches = [];
    for (const match of matches.slice(0, 3)) {
      const internship = await repository.getById('internships', String(match.internshipId));
      if (internship) topMatches.push({ title: internship.title, company: internship.company, score: match.score });
    }
    await repository.create('resumeHistory', {
      userId,
      label: `Resume #${(await repository.getAll('resumeHistory', { userId })).length + 1}`,
      skills: previous.skills || [],
      summary: summarizeText(previous.resumeText, 320),
      topMatches,
      matchCount: matches.length,
      highMatchCount: matches.filter((item) => item.score >= 80).length,
      resumeVersionCount: resumeVersions.length,
      supersededAt: new Date()
    });
  }

  const profile = await repository.upsert(
    'profiles',
    { userId },
    { userId },
    {
      userId,
      skills: parsed.skills,
      projects: parsed.projects,
      experience: parsed.experience,
      education: parsed.education,
      resumeText: parsed.resumeText,
      embedding: parsed.embedding,
      preferences: previous?.preferences || emptyPreferences
    }
  );
  await repository.deleteWhere('matches', { userId });
  await repository.deleteWhere('resumeVersions', { userId });
  try {
    await syncInternshipsForProfile({ ...profile, userId });
  } catch (error) {
    console.error(`Discovery re-sync after resume upload failed: ${error.message}`);
  }
  res.json({ profile, summary: parsed.summary, pipelineReset: true });
});

export const updatePreferences = asyncHandler(async (req, res) => {
  const userId = String(req.user._id);
  const current = await repository.getOne('profiles', { userId });
  if (!current) throw httpError(404, 'Profile not found.');
  const preferences = {
    roles: req.body.roles === undefined ? current.preferences?.roles || [] : parseListInput(req.body.roles),
    location: req.body.location === undefined ? current.preferences?.location || '' : String(req.body.location).trim(),
    workMode: req.body.workMode === undefined ? current.preferences?.workMode || '' : String(req.body.workMode).trim(),
    stipendRange: req.body.stipendRange === undefined ? current.preferences?.stipendRange || '' : String(req.body.stipendRange).trim()
  };
  const profile = await repository.updateById('profiles', String(current._id), { preferences });
  res.json({ profile });
});
