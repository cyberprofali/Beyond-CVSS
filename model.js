function prioritize({severity, exposed, critical, known}) {
  if (typeof severity !== 'number' || !Number.isFinite(severity) || severity < 0 || severity > 10 ||
    ![exposed, critical, known].every(value => typeof value === 'boolean')) throw Error('Check all inputs')
  const reasons = []
  if (known) reasons.push('Known exploitation')
  if (exposed) reasons.push('External exposure')
  if (critical) reasons.push('Critical service')
  const score = Math.round(severity*5) + 25*known + 15*exposed + 10*critical
  const priority = (known && (critical || exposed)) || score >= 75 ? 'P1'
    : known || score >= 50 ? 'P2' : score >= 25 ? 'P3' : 'P4'
  return {score,priority,reasons}
}
if (typeof module !== 'undefined') module.exports = prioritize
