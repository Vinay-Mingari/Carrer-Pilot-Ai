import { repository } from '../services/repository.js';
import { APPLICATION_STATUSES, STATUS_RANK } from '../models/Application.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

const milestone = {
  APPLIED: ['Application submitted', (label) => `${label} was marked as applied.`],
  INTERVIEW: ['Interview stage', (label) => `${label} moved to Interview. Prepare your talking points.`],
  OFFER: ['Offer received', (label) => `Congratulations! ${label} resulted in an offer.`],
  REJECTED: ['Application closed', (label) => `${label} was marked rejected. Capture the learnings and keep going.`]
};

async function createNotification(userId, title, message) {
  return repository.create('notifications', { userId: String(userId), title, message, read: false });
}

async function notifyMilestone(userId, status, internship) {
  const content = milestone[status];
  if (content) await createNotification(userId, content[0], content[1](`${internship.title} at ${internship.company}`));
}

export const listApplications = asyncHandler(async (req, res) => {
  const applications = await repository.getAll('applications', { userId: String(req.user._id) }, { updatedAt: -1 });
  const enriched = [];
  for (const application of applications) enriched.push({
    ...application,
    internship: await repository.getById('internships', String(application.internshipId))
  });
  res.json({ applications: enriched.filter((item) => item.internship) });
});

export const saveApplication = asyncHandler(async (req, res) => {
  const userId = String(req.user._id);
  const internshipId = String(req.body.internshipId || '');
  if (!internshipId) throw httpError(400, 'internshipId is required.');
  const internship = await repository.getById('internships', internshipId);
  if (!internship) throw httpError(404, 'Internship not found.');
  const requestedStatus = req.body.status || 'SAVED';
  if (!APPLICATION_STATUSES.includes(requestedStatus)) throw httpError(400, 'Invalid application status.');
  let existing = await repository.getOne('applications', { userId, internshipId });
  if (!existing) {
    try {
      const application = await repository.create('applications', {
        userId, internshipId, status: requestedStatus,
        appliedAt: requestedStatus === 'APPLIED' ? new Date() : undefined,
        nextActionDate: req.body.nextActionDate || undefined,
        notes: String(req.body.notes || '')
      });
      await createNotification(userId, 'Application saved', `${internship.title} at ${internship.company} was added to your tracker.`);
      await notifyMilestone(userId, requestedStatus, internship);
      return res.status(201).json({ application: { ...application, internship } });
    } catch (error) {
      if (error.code !== 11000) throw error;
      existing = await repository.getOne('applications', { userId, internshipId });
      if (!existing) throw error;
    }
  }
  const updates = {};
  if (STATUS_RANK[requestedStatus] > STATUS_RANK[existing.status]) {
    updates.status = requestedStatus;
    if (requestedStatus === 'APPLIED' && !existing.appliedAt) updates.appliedAt = new Date();
  }
  if (req.body.nextActionDate !== undefined) updates.nextActionDate = req.body.nextActionDate || null;
  if (req.body.notes !== undefined) updates.notes = String(req.body.notes);
  const application = Object.keys(updates).length
    ? await repository.updateById('applications', String(existing._id), updates)
    : existing;
  if (updates.status) await notifyMilestone(userId, updates.status, internship);
  res.json({ application: { ...application, internship } });
});

export const updateApplication = asyncHandler(async (req, res) => {
  const id = String(req.params.id);
  const existing = await repository.getById('applications', id);
  if (!existing || String(existing.userId) !== String(req.user._id)) throw httpError(404, 'Application not found.');
  const updates = {};
  if (req.body.status !== undefined) {
    if (!APPLICATION_STATUSES.includes(req.body.status)) throw httpError(400, 'Invalid application status.');
    updates.status = req.body.status;
    if (req.body.status === 'APPLIED' && !existing.appliedAt) updates.appliedAt = new Date();
  }
  if (req.body.nextActionDate !== undefined) updates.nextActionDate = req.body.nextActionDate || null;
  if (req.body.notes !== undefined) updates.notes = String(req.body.notes);
  const application = await repository.updateById('applications', id, updates);
  if (updates.status && updates.status !== existing.status) {
    const internship = await repository.getById('internships', String(existing.internshipId));
    if (internship) await notifyMilestone(String(req.user._id), updates.status, internship);
  }
  res.json({ application: { ...application, internship: await repository.getById('internships', String(application.internshipId)) } });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const id = String(req.params.id);
  const existing = await repository.getById('applications', id);
  if (!existing || String(existing.userId) !== String(req.user._id)) throw httpError(404, 'Application not found.');
  await repository.deleteById('applications', id);
  res.json({ success: true, id });
});
