// Mosca's rule for "harvest now, decrypt later" risk, for the
// post-quantum article's calculator widget. Pure so node --test can
// exercise it: if (years a secret must stay safe) + (years to switch
// locks) > (years until a quantum computer can break them), you are
// already late — attackers can copy the locked data today and wait.

export type RiskVerdict = 'late' | 'tight' | 'ok';

export interface RiskAssessment {
  total: number; // secret lifetime + migration time
  margin: number; // quantumYears - total; negative means already late
  verdict: RiskVerdict;
  headline: string;
}

export function assessRisk(secretYears: number, migrationYears: number, quantumYears: number): RiskAssessment {
  const total = secretYears + migrationYears;
  const margin = quantumYears - total;
  if (margin < 0) {
    return {
      total, margin, verdict: 'late',
      headline: `Already late by ${Math.abs(margin)} years — data copied today outlives your switch.`,
    };
  }
  if (margin <= 5) {
    return {
      total, margin, verdict: 'tight',
      headline: `Tight: only ${margin} years of slack. Start the migration now, longest-lived secrets first.`,
    };
  }
  return {
    total, margin, verdict: 'ok',
    headline: `${margin} years of slack. You have time — use it to switch in an orderly way, not in a panic.`,
  };
}
