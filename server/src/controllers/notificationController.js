import { repository } from '../services/repository.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await repository.getAll('notifications', { userId: String(req.user._id) }, { createdAt: -1 });
  res.json({ notifications });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await repository.getById('notifications', String(req.params.id));
  if (!notification || String(notification.userId) !== String(req.user._id)) throw httpError(404, 'Notification not found.');
  const updated = await repository.updateById('notifications', String(req.params.id), { read: true });
  res.json({ notification: updated });
});
