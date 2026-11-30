/**
 * TOPSIS (Technique for Order Preference by Similarity to Ideal Solution)
 * Full implementation for road maintenance prioritization.
 *
 * Steps:
 * 1. Build decision matrix from road data
 * 2. Vector normalization
 * 3. Weighted normalization
 * 4. Determine ideal best (A+) and ideal worst (A-) solutions
 * 5. Calculate Euclidean distances from each solution
 * 6. Compute preference score (Ci = Di- / (Di+ + Di-))
 * 7. Rank by descending preference score
 */

import type { RoadSegment, TopsisWeights, TopsisResult, TopsisCalculationDetails, PriorityLevel } from '../types';
import { PRIORITY_THRESHOLDS } from '../constants';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function vectorNorm(values: number[]): number {
  return Math.sqrt(values.reduce((sum, v) => sum + v * v, 0));
}

function euclideanDistance(a: number[], b: number[]): number {
  return Math.sqrt(a.reduce((sum, v, i) => sum + Math.pow(v - b[i], 2), 0));
}

function getPriorityLevel(score: number): PriorityLevel {
  if (score >= PRIORITY_THRESHOLDS.critical) return 'Critical';
  if (score >= PRIORITY_THRESHOLDS.high)     return 'High';
  if (score >= PRIORITY_THRESHOLDS.medium)   return 'Medium';
  return 'Low';
}

function getRecommendedAction(priority: PriorityLevel, damageSeverity: number): string {
  switch (priority) {
    case 'Critical':
      return damageSeverity >= 90
        ? 'Immediate full reconstruction — close road if unsafe'
        : 'Emergency rehabilitation within 1 month';
    case 'High':
      return 'Schedule major repair within 3 months';
    case 'Medium':
      return 'Plan routine maintenance within 6 months';
    case 'Low':
      return 'Monitor condition — preventive maintenance within 1 year';
  }
}

// ─── Main TOPSIS Engine ───────────────────────────────────────────────────────

export function runTopsis(
  roads: RoadSegment[],
  weights: TopsisWeights,
): TopsisCalculationDetails {
  if (roads.length === 0) {
    return {
      weights,
      idealPositive: { damageSeverity: 0, dailyTrafficVolume: 0, accidentRiskScore: 0, publicAccessibility: 0, maintenanceCost: 0 },
      idealNegative: { damageSeverity: 0, dailyTrafficVolume: 0, accidentRiskScore: 0, publicAccessibility: 0, maintenanceCost: 0 },
      results: [],
    };
  }

  // Convert weights from percentages to decimals
  const w = {
    damageSeverity:     weights.damageSeverity     / 100,
    dailyTrafficVolume: weights.dailyTrafficVolume  / 100,
    accidentRiskScore:  weights.accidentRiskScore   / 100,
    publicAccessibility:weights.publicAccessibility / 100,
    maintenanceCost:    weights.maintenanceCost     / 100,
  };

  // Step 1: Extract raw criterion values
  const rawDamage        = roads.map(r => r.damageSeverity);
  const rawTraffic       = roads.map(r => r.dailyTrafficVolume);
  const rawAccident      = roads.map(r => r.accidentRiskScore);
  const rawAccessibility = roads.map(r => r.publicAccessibility);
  const rawCost          = roads.map(r => r.maintenanceCost);

  // Step 2: Vector normalization — divide each value by the column's Euclidean norm
  const normDamage        = vectorNorm(rawDamage);
  const normTraffic       = vectorNorm(rawTraffic);
  const normAccident      = vectorNorm(rawAccident);
  const normAccessibility = vectorNorm(rawAccessibility);
  const normCost          = vectorNorm(rawCost);

  // Guard against zero norms (all-zero column)
  const safeDiv = (v: number, n: number) => (n === 0 ? 0 : v / n);

  const nd = roads.map(r => safeDiv(r.damageSeverity,      normDamage));
  const nt = roads.map(r => safeDiv(r.dailyTrafficVolume,  normTraffic));
  const na = roads.map(r => safeDiv(r.accidentRiskScore,   normAccident));
  const nac= roads.map(r => safeDiv(r.publicAccessibility, normAccessibility));
  const nc = roads.map(r => safeDiv(r.maintenanceCost,     normCost));

  // Step 3: Weighted normalization
  const wd = nd.map(v => v * w.damageSeverity);
  const wt = nt.map(v => v * w.dailyTrafficVolume);
  const wa = na.map(v => v * w.accidentRiskScore);
  const wac= nac.map(v => v * w.publicAccessibility);
  const wc = nc.map(v => v * w.maintenanceCost);

  // Step 4: Ideal solutions
  // Benefit criteria: A+ = max, A- = min
  // Cost criteria:    A+ = min, A- = max
  const idealPositive = {
    damageSeverity:      Math.max(...wd),
    dailyTrafficVolume:  Math.max(...wt),
    accidentRiskScore:   Math.max(...wa),
    publicAccessibility: Math.max(...wac),
    maintenanceCost:     Math.min(...wc),   // cost: ideal = minimum
  };
  const idealNegative = {
    damageSeverity:      Math.min(...wd),
    dailyTrafficVolume:  Math.min(...wt),
    accidentRiskScore:   Math.min(...wa),
    publicAccessibility: Math.min(...wac),
    maintenanceCost:     Math.max(...wc),   // cost: worst = maximum
  };

  // Step 5–7: Distances and preference scores
  const rawResults = roads.map((road, i) => {
    const rowValues = [wd[i], wt[i], wa[i], wac[i], wc[i]];
    const posIdeal  = [
      idealPositive.damageSeverity,
      idealPositive.dailyTrafficVolume,
      idealPositive.accidentRiskScore,
      idealPositive.publicAccessibility,
      idealPositive.maintenanceCost,
    ];
    const negIdeal  = [
      idealNegative.damageSeverity,
      idealNegative.dailyTrafficVolume,
      idealNegative.accidentRiskScore,
      idealNegative.publicAccessibility,
      idealNegative.maintenanceCost,
    ];

    const distPos = euclideanDistance(rowValues, posIdeal);
    const distNeg = euclideanDistance(rowValues, negIdeal);
    const denom = distPos + distNeg;
    const preferenceScore = denom === 0 ? 0 : distNeg / denom;

    return {
      roadId:               road.id,
      roadName:             road.name,
      district:             road.district,
      damageSeverity:       road.damageSeverity,
      dailyTrafficVolume:   road.dailyTrafficVolume,
      accidentRiskScore:    road.accidentRiskScore,
      publicAccessibility:  road.publicAccessibility,
      maintenanceCost:      road.maintenanceCost,
      lengthKm:             road.lengthKm,
      normalizedDamage:     nd[i],
      normalizedTraffic:    nt[i],
      normalizedAccident:   na[i],
      normalizedAccessibility: nac[i],
      normalizedCost:       nc[i],
      weightedDamage:       wd[i],
      weightedTraffic:      wt[i],
      weightedAccident:     wa[i],
      weightedAccessibility:wac[i],
      weightedCost:         wc[i],
      distancePositive:     distPos,
      distanceNegative:     distNeg,
      preferenceScore,
      rank: 0,       // assigned below
      priority: 'Low' as PriorityLevel,
      recommendedAction: '',
    };
  });

  // Sort by descending preference score, assign rank (handle ties by stable order)
  rawResults.sort((a, b) => b.preferenceScore - a.preferenceScore);
  rawResults.forEach((r, i) => {
    r.rank = i + 1;
    r.priority = getPriorityLevel(r.preferenceScore);
    r.recommendedAction = getRecommendedAction(r.priority, r.damageSeverity);
  });

  return { weights, idealPositive, idealNegative, results: rawResults };
}

// ─── Budget Allocation (greedy ranking-based heuristic) ───────────────────────
export function allocateBudget(
  results: TopsisResult[],
  availableBudget: number,
): {
  selectedProjects: TopsisResult[];
  deferredProjects: TopsisResult[];
  allocatedBudget: number;
  remainingBudget: number;
  fundingGap: number;
  utilizationPct: number;
} {
  let remaining = availableBudget;
  const selected: TopsisResult[] = [];
  const deferred: TopsisResult[] = [];

  // Projects sorted by rank (ascending = higher priority first)
  const sorted = [...results].sort((a, b) => a.rank - b.rank);

  for (const project of sorted) {
    if (project.maintenanceCost <= remaining) {
      selected.push(project);
      remaining -= project.maintenanceCost;
    } else {
      deferred.push(project);
    }
  }

  const allocated = availableBudget - remaining;
  const fundingGap = deferred.reduce((sum, p) => sum + p.maintenanceCost, 0);
  const utilizationPct = availableBudget > 0 ? (allocated / availableBudget) * 100 : 0;

  return {
    selectedProjects: selected,
    deferredProjects: deferred,
    allocatedBudget: allocated,
    remainingBudget: remaining,
    fundingGap,
    utilizationPct,
  };
}

// ─── Statistics helpers ────────────────────────────────────────────────────────
export function computeStats(roads: RoadSegment[]) {
  if (roads.length === 0) {
    return {
      totalSegments: 0,
      totalLengthKm: 0,
      severelyDamaged: 0,
      avgDamageSeverity: 0,
      avgTraffic: 0,
      avgAccidentRisk: 0,
      totalMaintenanceCost: 0,
      districtCounts: {} as Record<string, number>,
      districtCosts:  {} as Record<string, number>,
    };
  }

  const districtCounts: Record<string, number> = {};
  const districtCosts:  Record<string, number> = {};

  for (const r of roads) {
    districtCounts[r.district] = (districtCounts[r.district] ?? 0) + 1;
    districtCosts[r.district]  = (districtCosts[r.district]  ?? 0) + r.maintenanceCost;
  }

  return {
    totalSegments:        roads.length,
    totalLengthKm:        roads.reduce((s, r) => s + r.lengthKm, 0),
    severelyDamaged:      roads.filter(r => r.damageSeverity >= 70).length,
    avgDamageSeverity:    roads.reduce((s, r) => s + r.damageSeverity, 0) / roads.length,
    avgTraffic:           roads.reduce((s, r) => s + r.dailyTrafficVolume, 0) / roads.length,
    avgAccidentRisk:      roads.reduce((s, r) => s + r.accidentRiskScore, 0) / roads.length,
    totalMaintenanceCost: roads.reduce((s, r) => s + r.maintenanceCost, 0),
    districtCounts,
    districtCosts,
  };
}
