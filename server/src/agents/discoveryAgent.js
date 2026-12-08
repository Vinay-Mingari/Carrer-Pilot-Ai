import { env } from '../config/env.js';
import { internshipCatalog } from '../data/internshipCatalog.js';
import { seedInternships } from '../data/seedInternships.js';
import { generateEmbedding } from '../services/ollamaService.js';
import { extractSkills, normalizeSkill, uniqueStrings } from '../utils/text.js';

const earlyCareer = /intern|graduate|trainee|junior|entry[- ]level|apprentice/i;

const stripHtml = (value = '') => String(value)
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&')
  .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
  .replace(/\s+/g, ' ').trim();

export async function fetchLiveInternships(profile = {}) {
  if (!env.enableLiveDiscovery) return [];
  const term = profile.preferences?.roles?.[0] || profile.skills?.[0] || 'developer';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const url = new URL('https://remotive.com/api/remote-jobs');
    url.searchParams.set('search', term);
    url.searchParams.set('limit', '40');
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return [];
    const result = await response.json();
    return (result.jobs || []).filter((job) => earlyCareer.test(job.title || '')).map((job) => {
      const description = stripHtml(job.description || '');
      return {
        title: job.title,
        company: job.company_name || 'Remote employer',
        description,
        skillsRequired: extractSkills(`${job.title} ${description}`),
        location: job.candidate_required_location || 'Remote',
        applyLink: job.url,
        source: 'Remotive (live)',
        deadline: null,
        postedDate: job.publication_date ? new Date(job.publication_date) : new Date(),
        embedding: []
      };
    }).filter((job) => job.title && job.applyLink);
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

export function relevanceScore(profile, internship) {
  const userSkills = new Set((profile.skills || []).map(normalizeSkill));
  const overlap = (internship.skillsRequired || []).filter((skill) => userSkills.has(normalizeSkill(skill))).length;
  const roleWords = (profile.preferences?.roles || []).flatMap((role) => normalizeSkill(role).split(/[\s/-]+/)).filter(Boolean);
  const jobText = `${internship.title} ${internship.description}`.toLowerCase();
  const roleMatch = roleWords.some((word) => word.length > 2 && jobText.includes(word));
  const locationMatch = profile.preferences?.location
    && String(internship.location || '').toLowerCase().includes(String(profile.preferences.location).toLowerCase());
  return overlap * 2 + (roleMatch ? 2 : 0) + (locationMatch ? 1 : 0);
}

export function hasSkillOverlap(profile, internship) {
  const userSkills = new Set((profile.skills || []).map(normalizeSkill));
  return (internship.skillsRequired || []).some((skill) => userSkills.has(normalizeSkill(skill)));
}

function normalizeInternship(internship) {
  return {
    title: String(internship.title || 'Internship').trim(),
    company: String(internship.company || 'Company').trim(),
    description: String(internship.description || ''),
    skillsRequired: uniqueStrings(internship.skillsRequired || []),
    location: internship.location || 'Remote',
    applyLink: internship.applyLink || 'https://www.linkedin.com/jobs/',
    source: internship.source || 'CareerPilot curated',
    deadline: internship.deadline ? new Date(internship.deadline) : null,
    postedDate: internship.postedDate ? new Date(internship.postedDate) : new Date(),
    embedding: internship.embedding || []
  };
}

export async function discoverInternships(profile = null) {
  const hasSignal = Boolean(profile && ((profile.skills || []).length || (profile.preferences?.roles || []).length));
  if (!hasSignal) return seedInternships.map(normalizeInternship);
  const live = await fetchLiveInternships(profile);
  const seen = new Set();
  const pool = [...internshipCatalog, ...live].filter((item) => {
    const key = `${item.title}::${item.company}`.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const ranked = pool.map((item) => ({ item, score: relevanceScore(profile, item) }))
    .filter(({ item, score }) => score > 0 && (!(profile.skills || []).length || hasSkillOverlap(profile, item)))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(({ item }) => normalizeInternship(item));
  const results = ranked.length ? ranked : seedInternships.map(normalizeInternship);
  return Promise.all(results.map(async (item) => ({
    ...item,
    embedding: item.embedding.length ? item.embedding : await generateEmbedding(`${item.title}\n${item.description}`)
  })));
}

export async function scrapeCompanyPage(url) {
  let target;
  try {
    target = new URL(url);
    if (!['http:', 'https:'].includes(target.protocol)) return null;
  } catch {
    return null;
  }
  let browser;
  try {
    const { chromium } = await import('playwright');
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    const response = await page.goto(target.href, { waitUntil: 'domcontentloaded', timeout: 5000 });
    if (!response?.ok()) return null;
    return stripHtml(await page.locator('body').innerText()).slice(0, 20000);
  } catch {
    return null;
  } finally {
    await browser?.close().catch(() => {});
  }
}
