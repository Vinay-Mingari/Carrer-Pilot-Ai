import { normalizeSkill, prettySkill } from '../utils/text.js';

const skillsHeading = /^(technical skills|core skills|key skills|skill set|technologies|technical proficiencies|skills)\s*:?\s*(.*)$/i;
const otherHeading = /^(experience|work experience|professional experience|education|projects?|certifications?|summary|professional summary|objective|awards|activities|interests|references|languages|publications|volunteering|profile|contact|career history)\s*:?\s*$/i;
const splitSkills = (value) => value.split(/[,|/;•]+/).map((item) => item.trim()).filter(Boolean);

function tailorSkills(text, requiredSkills, matchedSkills, missingSkills) {
  const lineEnding = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.split(/\r?\n/);
  let start = -1;
  let end = -1;
  let inline = false;
  let headingLabel = 'Skills';
  let originalTokens = [];
  for (let index = 0; index < lines.length; index += 1) {
    const heading = lines[index].trim().match(skillsHeading);
    if (!heading) continue;
    start = index;
    inline = Boolean(heading[2]);
    headingLabel = heading[1];
    originalTokens = inline ? splitSkills(heading[2]) : [];
    end = index;
    if (!inline) {
      while (end + 1 < lines.length && lines[end + 1].trim() && !otherHeading.test(lines[end + 1].trim())) {
        end += 1;
        originalTokens.push(...splitSkills(lines[end]));
      }
    }
    break;
  }

  const consumed = new Set();
  const ordered = [];
  for (const required of requiredSkills) {
    originalTokens.forEach((token, index) => {
      if (normalizeSkill(token) === normalizeSkill(required) && !consumed.has(index)) {
        ordered.push(token);
        consumed.add(index);
      }
    });
  }
  for (const skill of matchedSkills) {
    if (!originalTokens.some((token) => normalizeSkill(token) === normalizeSkill(skill))) ordered.push(prettySkill(skill));
  }
  originalTokens.forEach((token, index) => {
    if (!consumed.has(index)) ordered.push(token);
  });
  if (start >= 0) {
    const replacement = inline ? `${headingLabel}: ${ordered.join(', ')}` : ordered.join(', ');
    if (inline) lines.splice(start, 1, replacement);
    else if (end > start) lines.splice(start + 1, end - start, replacement);
    else lines.splice(start + 1, 0, replacement);
  } else {
    lines.splice(Math.min(2, lines.length), 0, `Skills: ${ordered.join(', ')}`, '');
  }

  return {
    content: lines.join(lineEnding),
    changed: start >= 0 ? ordered.length !== originalTokens.length || !originalTokens.every((item, index) => ordered[index] === item) : true,
    hasSection: start >= 0,
    missingSkills
  };
}

export function generateResumeVariant(profile, internship, match = {}) {
  const result = tailorSkills(
    profile.resumeText || '',
    internship.skillsRequired || [],
    match.matchedSkills || [],
    match.missingSkills || []
  );
  const changeSummary = [];
  if (result.changed) changeSummary.push('Reordered your existing skills to prioritize those requested for this role.');
  else changeSummary.push('Kept your existing skills section because no truthful reordering was needed.');
  if (!result.hasSection) changeSummary.push('Added a skills line using skills already present in your profile.');
  if (result.missingSkills.length) changeSummary.push(`Skills to strengthen (not added to the resume): ${result.missingSkills.join(', ')}.`);
  changeSummary.push('Human approval required before using this tailored resume.');
  return {
    content: result.content,
    changeSummary,
    matchedSkills: match.matchedSkills || [],
    missingSkills: match.missingSkills || [],
    approved: false
  };
}
