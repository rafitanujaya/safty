import { DECISIONS, RISK_LEVELS } from "./fileInspectorRules";

export function calculateRiskScore(signals) {
  const score = signals.reduce((total, signal) => {
    return total + signal.score;
  }, 0);

  console.log(score);

  return Math.min(score, 100);
}

export function getRiskLevel(score) {
  if (score >= 70) return RISK_LEVELS.DANGEROUS;
  if (score >= 30) return RISK_LEVELS.SUSPICIOUS;

  return RISK_LEVELS.SAFE;
}

export function getDecision(level) {
  if (level === RISK_LEVELS.DANGEROUS) {
    return DECISIONS.REQUIRE_STRONG_CONFIRMATION;
  }

  if (level === RISK_LEVELS.SUSPICIOUS) {
    return DECISIONS.REQUIRE_CONFIRMATION;
  }

  return DECISIONS.AUTO_ALLOW;
}