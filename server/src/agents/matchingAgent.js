import { normalizeSkill } from '../utils/text.js';
import { generateLocalText } from '../services/ollamaService.js';

export async function scoreInternship(profile, internship) {
  const profileSkills = new Set((profile.skills || []).map(normalizeSkill));
  const required = internship.skillsRequired || [];
  const matchedSkills = required.filter((skill) => profileSkills.has(normalizeSkill(skill)));
  const missingSkills = required.filter((skill) => !profileSkills.has(normalizeSkill(skill)));
  const skillPoints = required.length ? Math.round((matchedSkills.length / required.length) * 80) : 45;
  const jobText = `${internship.title} ${internship.description}`.toLowerCase();
  const roleAlignment = (profile.preferences?.roles || []).some((role) => {
    const term = String(role).toLowerCase().trim();
    return term && jobText.includes(term);
  }) ? 10 : 0;
  const location = String(profile.preferences?.location || '').toLowerCase().trim();
  const locationAlignment = location && String(internship.location || '').toLowerCase().includes(location) ? 10 : 0;
  const score = Math.min(100, skillPoints + roleAlignment + locationAlignment);
  const fallback = `Matched ${matchedSkills.length} of ${required.length} listed skills.${missingSkills.length ? ` Focus on ${missingSkills.slice(0, 3).join(', ')} to strengthen your fit.` : ' Your listed skills align well with this role.'}`;
  const reason = await generateLocalText(`In one factual sentence, explain a candidate's fit. Matched skills: ${matchedSkills.join(', ') || 'none'}. Missing skills: ${missingSkills.join(', ') || 'none'}. Job: ${internship.title}.`) || fallback;
  return {
    score,
    matchedSkills,
    missingSkills,
    reason,
    scoreBreakdown: {
      skillPoints,
      skillPointsPossible: required.length ? 80 : 45,
      matchedSkillCount: matchedSkills.length,
      requiredSkillCount: required.length,
      roleAlignment,
      locationAlignment
    }
  };
}
