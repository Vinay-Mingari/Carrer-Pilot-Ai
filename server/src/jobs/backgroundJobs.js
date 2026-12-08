import cron from 'node-cron';
import { env } from '../config/env.js';
import { repository } from '../services/repository.js';
import { syncInternshipsForProfile, regenerateMatches } from '../services/pipelineService.js';
import { discoverInternships } from '../agents/discoveryAgent.js';
import { seedInternships } from '../data/seedInternships.js';

let queue = null;
let worker = null;
let redis = null;

async function upsertInternship(item) {
  return repository.upsert('internships', { title: item.title, company: item.company }, { title: item.title, company: item.company }, item);
}

async function syncInternshipsJob() {
  const profiles = await repository.getAll('profiles');
  if (!profiles.length) {
    const discovered = await discoverInternships(null);
    for (const item of discovered.length ? discovered : seedInternships) await upsertInternship(item);
    return;
  }
  for (const profile of profiles) await syncInternshipsForProfile(profile);
}

async function recalculateMatchesJob() {
  const profiles = await repository.getAll('profiles');
  for (const profile of profiles) if (profile.resumeText) await regenerateMatches(String(profile.userId), profile);
}

async function createReminder(userId, title, message) {
  if (await repository.getOne('notifications', { userId: String(userId), message })) return;
  await repository.create('notifications', { userId: String(userId), title, message, read: false });
}

async function notifyUsersJob() {
  const users = await repository.getAll('users');
  const now = Date.now();
  const inThreeDays = now + 3 * 86400000;
  for (const user of users) {
    const userId = String(user._id);
    const matches = await repository.getAll('matches', { userId });
    const internships = await repository.getAll('internships');
    for (const internship of internships) {
      if (internship.deadline && new Date(internship.deadline).getTime() <= inThreeDays && new Date(internship.deadline).getTime() >= now) {
        await createReminder(userId, 'Deadline approaching', `${internship.title} at ${internship.company} closes within 3 days.`);
      }
    }
    for (const match of matches.filter((item) => item.score >= 80)) {
      const internship = await repository.getById('internships', String(match.internshipId));
      if (internship) await createReminder(userId, 'High-match opportunity', `${internship.title} at ${internship.company} is a ${match.score}% match.`);
    }
    const applications = await repository.getAll('applications', { userId, status: 'APPLIED' });
    for (const application of applications) {
      if (application.appliedAt && now - new Date(application.appliedAt).getTime() > 7 * 86400000) {
        const internship = await repository.getById('internships', String(application.internshipId));
        if (internship) await createReminder(userId, 'Follow-up reminder', `Follow up on your application to ${internship.title} at ${internship.company}.`);
      }
    }
  }
}

const jobs = { syncInternshipsJob, recalculateMatchesJob, notifyUsersJob };

export async function startQueues() {
  if (!env.redisUrl) return null;
  try {
    const [{ default: IORedis }, { Queue, Worker }] = await Promise.all([import('ioredis'), import('bullmq')]);
    redis = new IORedis(env.redisUrl, { maxRetriesPerRequest: null });
    queue = new Queue('careerpilot-background', { connection: redis });
    worker = new Worker('careerpilot-background', async (job) => {
      if (jobs[job.name]) await jobs[job.name]();
    }, { connection: redis });
    worker.on('failed', (job, error) => console.error(`Background job ${job?.name} failed: ${error.message}`));
    return queue;
  } catch (error) {
    console.error(`Redis queue unavailable; scheduled jobs will run inline: ${error.message}`);
    queue = null;
    return null;
  }
}

function schedule(expression, name) {
  cron.schedule(expression, () => {
    const operation = queue ? queue.add(name, {}, { removeOnComplete: 100, removeOnFail: 100 }) : jobs[name]();
    Promise.resolve(operation).catch((error) => console.error(`${name} failed: ${error.message}`));
  });
}

export function startCronJobs() {
  schedule('0 */6 * * *', 'syncInternshipsJob');
  schedule('0 2 * * *', 'recalculateMatchesJob');
  schedule('0 * * * *', 'notifyUsersJob');
}

export async function stopBackgroundJobs() {
  await Promise.allSettled([queue?.close(), worker?.close(), redis?.quit()]);
}
