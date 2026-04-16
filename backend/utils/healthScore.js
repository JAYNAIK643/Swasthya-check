function computeHealthScore(answers) {
  if (!answers || !answers.length) return 100;
  let score = 100;
  for (const a of answers) {
    let penalty = 0;
    if (a.option === 'yes') penalty += 3;
    else if (a.option === 'sometimes') penalty += 2;
    else if (a.option === 'both') penalty += 4;
    const sev =
      a.severity === 'high' ? 2 : a.severity === 'medium' ? 1.5 : 1;
    score -= penalty * sev * 0.5;
  }
  return Math.max(0, Math.round(score));
}

module.exports = { computeHealthScore };
