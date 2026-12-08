import { prettySkill } from '../utils/text.js';

const actions = {
  javascript: 'Complete a focused JavaScript fundamentals module and practice array and async patterns.',
  react: 'Build a small accessible React interface using components, state and hooks.',
  node: 'Create a small Node.js service with validation and error handling.',
  'node.js': 'Create a small Node.js service with validation and error handling.',
  express: 'Build a REST endpoint with Express, request validation and consistent errors.',
  mongodb: 'Model a small dataset in MongoDB and implement CRUD queries.',
  python: 'Complete a Python data-processing exercise and document the result.',
  figma: 'Recreate one product flow in Figma and test it with a peer.',
  'data analysis': 'Analyze a public dataset and communicate three evidence-backed findings.',
  default: 'Study the fundamentals, then apply them in a small project you can demonstrate.'
};

export function buildSkillGapReport(match) {
  const missingSkills = match.missingSkills || [];
  return {
    internshipId: match.internshipId,
    missingSkills,
    priorities: missingSkills.map((skill, index) => ({
      skill,
      priority: index < 2 ? 'High' : 'Medium',
      suggestedAction: actions[String(skill).toLowerCase()] || actions.default,
      miniProject: `Create a compact portfolio project that demonstrates ${prettySkill(skill)} in a practical use case.`
    }))
  };
}
