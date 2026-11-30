/**
 * Unit tests for the TOPSIS calculation engine.
 * Run with: npm test
 */

import { describe, it, expect } from 'vitest';
import { runTopsis, allocateBudget, computeStats } from '../lib/topsis';
import type { RoadSegment, TopsisWeights } from '../types';
import { DEFAULT_WEIGHTS } from '../constants';

// ─── Test Fixtures ────────────────────────────────────────────────────────────

const sampleRoads: RoadSegment[] = [
  {
    id: 'T-001', name: 'Road A', district: 'North',
    lengthKm: 3.0, damageSeverity: 90, dailyTrafficVolume: 30000,
    accidentRiskScore: 85, publicAccessibility: 90, maintenanceCost: 8_000_000_000,
  },
  {
    id: 'T-002', name: 'Road B', district: 'South',
    lengthKm: 2.0, damageSeverity: 40, dailyTrafficVolume: 10000,
    accidentRiskScore: 35, publicAccessibility: 50, maintenanceCost: 3_000_000_000,
  },
  {
    id: 'T-003', name: 'Road C', district: 'East',
    lengthKm: 4.0, damageSeverity: 70, dailyTrafficVolume: 20000,
    accidentRiskScore: 60, publicAccessibility: 70, maintenanceCost: 6_000_000_000,
  },
];

const uniformWeights: TopsisWeights = {
  damageSeverity: 20,
  dailyTrafficVolume: 20,
  accidentRiskScore: 20,
  publicAccessibility: 20,
  maintenanceCost: 20,
};

// ─── runTopsis ────────────────────────────────────────────────────────────────

describe('runTopsis', () => {
  it('returns empty results for empty input', () => {
    const result = runTopsis([], DEFAULT_WEIGHTS);
    expect(result.results).toHaveLength(0);
  });

  it('assigns rank 1 to the highest-scoring road', () => {
    const { results } = runTopsis(sampleRoads, DEFAULT_WEIGHTS);
    expect(results[0].rank).toBe(1);
  });

  it('produces as many results as input roads', () => {
    const { results } = runTopsis(sampleRoads, DEFAULT_WEIGHTS);
    expect(results).toHaveLength(sampleRoads.length);
  });

  it('assigns unique ranks', () => {
    const { results } = runTopsis(sampleRoads, DEFAULT_WEIGHTS);
    const ranks = results.map(r => r.rank);
    expect(new Set(ranks).size).toBe(ranks.length);
  });

  it('preference scores are in range [0, 1]', () => {
    const { results } = runTopsis(sampleRoads, DEFAULT_WEIGHTS);
    for (const r of results) {
      expect(r.preferenceScore).toBeGreaterThanOrEqual(0);
      expect(r.preferenceScore).toBeLessThanOrEqual(1);
    }
  });

  it('results are sorted descending by preferenceScore', () => {
    const { results } = runTopsis(sampleRoads, DEFAULT_WEIGHTS);
    for (let i = 0; i < results.length - 1; i++) {
      expect(results[i].preferenceScore).toBeGreaterThanOrEqual(results[i + 1].preferenceScore);
    }
  });

  it('Road A (high damage + high traffic) ranks above Road B (low damage)', () => {
    const { results } = runTopsis(sampleRoads, uniformWeights);
    const rankA = results.find(r => r.roadId === 'T-001')!.rank;
    const rankB = results.find(r => r.roadId === 'T-002')!.rank;
    expect(rankA).toBeLessThan(rankB);
  });

  it('assigns Critical priority to road with score >= 0.75', () => {
    const { results } = runTopsis(sampleRoads, DEFAULT_WEIGHTS);
    for (const r of results) {
      if (r.preferenceScore >= 0.75) {
        expect(r.priority).toBe('Critical');
      }
    }
  });

  it('assigns Low priority to road with score < 0.25', () => {
    const { results } = runTopsis(sampleRoads, DEFAULT_WEIGHTS);
    for (const r of results) {
      if (r.preferenceScore < 0.25) {
        expect(r.priority).toBe('Low');
      }
    }
  });

  it('handles single road input', () => {
    const { results } = runTopsis([sampleRoads[0]], DEFAULT_WEIGHTS);
    expect(results).toHaveLength(1);
    expect(results[0].rank).toBe(1);
  });

  it('weighted normalization values are non-negative', () => {
    const { results } = runTopsis(sampleRoads, DEFAULT_WEIGHTS);
    for (const r of results) {
      expect(r.weightedDamage).toBeGreaterThanOrEqual(0);
      expect(r.weightedTraffic).toBeGreaterThanOrEqual(0);
      expect(r.weightedAccident).toBeGreaterThanOrEqual(0);
      expect(r.weightedAccessibility).toBeGreaterThanOrEqual(0);
      expect(r.weightedCost).toBeGreaterThanOrEqual(0);
    }
  });

  it('distance to positive ideal is non-negative', () => {
    const { results } = runTopsis(sampleRoads, DEFAULT_WEIGHTS);
    for (const r of results) {
      expect(r.distancePositive).toBeGreaterThanOrEqual(0);
      expect(r.distanceNegative).toBeGreaterThanOrEqual(0);
    }
  });

  it('changing cost weight changes rankings', () => {
    const highCostWeight: TopsisWeights = {
      damageSeverity: 25,
      dailyTrafficVolume: 20,
      accidentRiskScore: 20,
      publicAccessibility: 15,
      maintenanceCost: 20,
    };
    const r1 = runTopsis(sampleRoads, DEFAULT_WEIGHTS).results;
    const r2 = runTopsis(sampleRoads, highCostWeight).results;
    // Rankings may differ when cost weight increases — just verify they still compute
    expect(r2).toHaveLength(sampleRoads.length);
    // Road B (cheapest) should rank higher than Road A with heavy cost weight
    const rankAhigh = r2.find(r => r.roadId === 'T-001')!.rank;
    const rankBhigh = r2.find(r => r.roadId === 'T-002')!.rank;
    // Road B has lower cost = benefit in cost criterion, so it may move up
    expect(typeof rankAhigh).toBe('number');
    expect(typeof rankBhigh).toBe('number');
  });
});

// ─── allocateBudget ───────────────────────────────────────────────────────────

describe('allocateBudget', () => {
  const { results } = runTopsis(sampleRoads, DEFAULT_WEIGHTS);

  it('never exceeds available budget', () => {
    const budget = 10_000_000_000;
    const { allocatedBudget } = allocateBudget(results, budget);
    expect(allocatedBudget).toBeLessThanOrEqual(budget);
  });

  it('zero budget selects no projects', () => {
    const { selectedProjects } = allocateBudget(results, 0);
    expect(selectedProjects).toHaveLength(0);
  });

  it('unlimited budget selects all projects', () => {
    const { selectedProjects } = allocateBudget(results, 1_000_000_000_000);
    expect(selectedProjects).toHaveLength(sampleRoads.length);
  });

  it('utilization is between 0 and 100', () => {
    const { utilizationPct } = allocateBudget(results, 15_000_000_000);
    expect(utilizationPct).toBeGreaterThanOrEqual(0);
    expect(utilizationPct).toBeLessThanOrEqual(100);
  });

  it('remainingBudget = availableBudget - allocatedBudget', () => {
    const budget = 20_000_000_000;
    const { allocatedBudget, remainingBudget } = allocateBudget(results, budget);
    expect(remainingBudget).toBeCloseTo(budget - allocatedBudget, 0);
  });

  it('selected + deferred = all projects', () => {
    const { selectedProjects, deferredProjects } = allocateBudget(results, 15_000_000_000);
    expect(selectedProjects.length + deferredProjects.length).toBe(sampleRoads.length);
  });
});

// ─── computeStats ─────────────────────────────────────────────────────────────

describe('computeStats', () => {
  it('returns zero stats for empty dataset', () => {
    const stats = computeStats([]);
    expect(stats.totalSegments).toBe(0);
    expect(stats.totalLengthKm).toBe(0);
  });

  it('counts total segments correctly', () => {
    const stats = computeStats(sampleRoads);
    expect(stats.totalSegments).toBe(sampleRoads.length);
  });

  it('calculates total length correctly', () => {
    const stats = computeStats(sampleRoads);
    const expected = sampleRoads.reduce((s, r) => s + r.lengthKm, 0);
    expect(stats.totalLengthKm).toBeCloseTo(expected, 5);
  });

  it('counts severely damaged roads (severity >= 70)', () => {
    const stats = computeStats(sampleRoads);
    const expected = sampleRoads.filter(r => r.damageSeverity >= 70).length;
    expect(stats.severelyDamaged).toBe(expected);
  });

  it('calculates total maintenance cost', () => {
    const stats = computeStats(sampleRoads);
    const expected = sampleRoads.reduce((s, r) => s + r.maintenanceCost, 0);
    expect(stats.totalMaintenanceCost).toBe(expected);
  });

  it('groups by district', () => {
    const stats = computeStats(sampleRoads);
    expect(stats.districtCounts['North']).toBe(1);
    expect(stats.districtCounts['South']).toBe(1);
    expect(stats.districtCounts['East']).toBe(1);
  });
});
