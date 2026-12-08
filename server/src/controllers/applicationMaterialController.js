import { repository } from '../services/repository.js';
import { generateResumeVariant } from '../agents/applicationPreparationAgent.js';
import { scoreInternship } from '../agents/matchingAgent.js';
import { textToPdf } from '../utils/pdf.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

export const listResumeVersions = asyncHandler(async (req, res) => {
  const resumeVersions = await repository.getAll('resumeVersions', { userId: String(req.user._id) }, { createdAt: -1 });
  res.json({ resumeVersions });
});

async function markApplicationPreparing(userId, internshipId) {
  const existing = await repository.getOne('applications', { userId, internshipId: String(internshipId) });
  if (!existing) {
    await repository.create('applications', { userId, internshipId, status: 'PREPARING', notes: '' });
    return;
  }
  const rank = { SAVED: 0, PREPARING: 1, APPLIED: 2, INTERVIEW: 3, OFFER: 4, REJECTED: 4 };
  if (rank[existing.status] < rank.PREPARING) {
    await repository.updateById('applications', String(existing._id), { status: 'PREPARING' });
  }
}

export const generateResumeVersion = asyncHandler(async (req, res) => {
  const { internshipId } = req.body;
  if (!internshipId) throw httpError(400, 'internshipId is required.');
  const profile = await repository.getOne('profiles', { userId: String(req.user._id) });
  if (!profile?.resumeText) throw httpError(400, 'Upload a resume before generating a tailored version.');
  const internship = await repository.getById('internships', String(internshipId));
  if (!internship) throw httpError(404, 'Internship not found.');
  let match = await repository.getOne('matches', { userId: String(req.user._id), internshipId: String(internshipId) });
  if (!match) match = { ...(await scoreInternship(profile, internship)), internshipId };
  const variant = generateResumeVariant(profile, internship, match);
  const resumeVersion = await repository.create('resumeVersions', {
    userId: String(req.user._id), internshipId: String(internshipId), ...variant
  });
  await markApplicationPreparing(String(req.user._id), String(internshipId));
  res.status(201).json({ resumeVersion });
});

export const approveResumeVersion = asyncHandler(async (req, res) => {
  const id = String(req.body.resumeVersionId || '');
  const version = await repository.getById('resumeVersions', id);
  if (!version || String(version.userId) !== String(req.user._id)) throw httpError(404, 'Resume version not found.');
  const resumeVersion = await repository.updateById('resumeVersions', id, { approved: true });
  res.json({ resumeVersion });
});

export const downloadResumePdf = asyncHandler(async (req, res) => {
  const version = await repository.getById('resumeVersions', String(req.params.id));
  if (!version || String(version.userId) !== String(req.user._id)) throw httpError(404, 'Resume version not found.');
  const internship = await repository.getById('internships', String(version.internshipId));
  const slug = String(internship?.company || 'resume').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'resume';
  const pdf = textToPdf(version.content);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="careerpilot-${slug}.pdf"`);
  res.setHeader('Content-Length', pdf.length);
  res.send(pdf);
});
