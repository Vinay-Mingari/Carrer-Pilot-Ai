const percent = (part, total) => total ? Math.round((part / total) * 100) : 0;

export function buildAnalytics({ applications = [], matches = [], internships = [], profile = {} }) {
  const totalApplications = applications.length;
  const interviewsAndOffers = applications.filter((item) => ['INTERVIEW', 'OFFER'].includes(item.status)).length;
  const offers = applications.filter((item) => item.status === 'OFFER').length;
  const appliedIds = new Set(applications.filter((item) => item.status !== 'SAVED' && item.status !== 'PREPARING').map((item) => String(item.internshipId)));
  const appliedScores = matches.filter((item) => appliedIds.has(String(item.internshipId))).map((item) => Number(item.score) || 0);
  const matchScoreEffectiveness = appliedScores.length ? Math.round(appliedScores.reduce((sum, score) => sum + score, 0) / appliedScores.length) : 0;
  const skillCounts = new Map();
  const userSkills = new Set((profile.skills || []).map((skill) => String(skill).toLowerCase()));
  for (const internship of internships) {
    for (const skill of internship.skillsRequired || []) {
      if (userSkills.has(String(skill).toLowerCase())) skillCounts.set(skill, (skillCounts.get(skill) || 0) + 1);
    }
  }
  const topPerformingSkills = [...skillCounts.entries()]
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  const recommendationNote = matchScoreEffectiveness >= 70
    ? 'Your applied roles are a strong match. Keep following up promptly and tailor each application to the role.'
    : totalApplications
      ? 'Review role alignment and build evidence for recurring skill gaps before your next application.'
      : 'Start by exploring high-match opportunities, then track each application and follow-up date.';
  return {
    totalApplications,
    interviewRate: percent(interviewsAndOffers, totalApplications),
    offerRate: percent(offers, totalApplications),
    matchScoreEffectiveness,
    topPerformingSkills,
    recommendationNote
  };
}
