// "When does the lock break?" simulator math. Monthly projection from
// Dec 2026: physical and logical qubit counts double on reader-chosen
// clocks, the physical-qubit requirement shrinks at a chosen yearly
// rate (better math), and the lock falls in the first month when BOTH
// the physical and logical requirements are met. Pure and tested —
// every output is a scenario, never a forecast.

export interface SimTarget {
  id: 'ecc' | 'rsa';
  label: string;
  requiredPhysical: number;
  requiredLogical: number;
}

export const SIM_TARGETS: SimTarget[] = [
  { id: 'ecc', label: 'ECC-256 (Bitcoin)', requiredPhysical: 500_000, requiredLogical: 1200 },
  { id: 'rsa', label: 'RSA-2048', requiredPhysical: 1_000_000, requiredLogical: 1400 },
];

export interface SimInput {
  target: SimTarget;
  physicalDoublingMonths: number;
  logicalDoublingMonths: number;
  requirementDropPctPerYear: number;
}

export interface SimPoint {
  year: number;
  physical: number;
  logical: number;
  requiredPhysical: number;
}

export const SIM_START_YEAR = 2026.95; // Dec 2026
export const START_PHYSICAL = 2310;
export const START_LOGICAL = 8;

export function simulate(input: SimInput, horizonYears = 80): { points: SimPoint[]; breakYear: number | null } {
  const points: SimPoint[] = [];
  let breakYear: number | null = null;
  const totalMonths = Math.round(horizonYears * 12);
  for (let m = 0; m <= totalMonths; m += 3) {
    const years = m / 12;
    const year = SIM_START_YEAR + years;
    const physical = START_PHYSICAL * Math.pow(2, m / input.physicalDoublingMonths);
    const logical = START_LOGICAL * Math.pow(2, m / input.logicalDoublingMonths);
    const requiredPhysical =
      input.target.requiredPhysical * Math.pow(1 - input.requirementDropPctPerYear / 100, years);
    points.push({ year, physical, logical, requiredPhysical });
    if (breakYear === null && physical >= requiredPhysical && logical >= input.target.requiredLogical) {
      breakYear = year;
    }
  }
  return { points, breakYear };
}
