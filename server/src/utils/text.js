export const knownSkills = [
  'javascript', 'typescript', 'react', 'node.js', 'express', 'mongodb', 'python',
  'java', 'sql', 'html', 'css', 'tailwind', 'git', 'docker', 'aws', 'figma',
  'machine learning', 'data analysis', 'communication', 'problem solving',
  'product management', 'ui/ux', 'rest api', 'next.js', 'testing'
];

export const normalizeSkill = (skill = '') => String(skill).trim().toLowerCase()
  .replace(/\s+/g, ' ');

export function uniqueStrings(values = []) {
  const seen = new Set();
  return values.map((value) => String(value || '').trim()).filter((value) => {
    const key = normalizeSkill(value);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function extractSkills(text = '') {
  const source = String(text).toLowerCase();
  return knownSkills.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(source);
  });
}

export function summarizeText(text = '', max = 220) {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

export function parseListInput(value) {
  if (Array.isArray(value)) return uniqueStrings(value);
  return uniqueStrings(String(value || '').split(/[,;\n]/));
}

export function prettySkill(skill = '') {
  const canonical = knownSkills.find((item) => normalizeSkill(item) === normalizeSkill(skill));
  if (canonical) return canonical.replace(/\b\w/g, (letter) => letter.toUpperCase())
    .replace('Node.Js', 'Node.js').replace('Next.Js', 'Next.js').replace('Ui/Ux', 'UI/UX').replace('Rest Api', 'REST API');
  return String(skill).trim().replace(/\b\w/g, (letter) => letter.toUpperCase());
}
