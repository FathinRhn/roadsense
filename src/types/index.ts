// Core domain types for RoadSense DSS

export interface RoadSegment {
  id: string;
  name: string;
  district: string;
  lengthKm: number;
  damageSeverity: number;       // 1–100
  dailyTrafficVolume: number;   // vehicles/day
  accidentRiskScore: number;    // 1–100
  publicAccessibility: number;  // 1–100
  maintenanceCost: number;      // IDR
}

export interface CriterionWeight {
  id: keyof TopsisWeights;
  label: string;
  weight: number; // 0–100 (percentage)
  type: 'benefit' | 'cost';
  description: string;
}

export interface TopsisWeights {
  damageSeverity: number;
  dailyTrafficVolume: number;
  accidentRiskScore: number;
  publicAccessibility: number;
  maintenanceCost: number;
}

export interface TopsisResult {
  roadId: string;
  roadName: string;
  district: string;
  damageSeverity: number;
  dailyTrafficVolume: number;
  accidentRiskScore: number;
  publicAccessibility: number;
  maintenanceCost: number;
  lengthKm: number;

  // Normalized values
  normalizedDamage: number;
  normalizedTraffic: number;
  normalizedAccident: number;
  normalizedAccessibility: number;
  normalizedCost: number;

  // Weighted normalized values
  weightedDamage: number;
  weightedTraffic: number;
  weightedAccident: number;
  weightedAccessibility: number;
  weightedCost: number;

  // Distance to ideal solutions
  distancePositive: number;
  distanceNegative: number;

  // Final preference score and rank
  preferenceScore: number;
  rank: number;
  priority: PriorityLevel;
  recommendedAction: string;
}

export type PriorityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export interface TopsisCalculationDetails {
  weights: TopsisWeights;
  idealPositive: Record<keyof TopsisWeights, number>;
  idealNegative: Record<keyof TopsisWeights, number>;
  results: TopsisResult[];
}

export interface BudgetScenario {
  id: string;
  name: string;
  budget: number;
}

export interface BudgetAllocation {
  availableBudget: number;
  allocatedBudget: number;
  remainingBudget: number;
  fundingGap: number;
  utilizationPct: number;
  selectedProjects: TopsisResult[];
  deferredProjects: TopsisResult[];
}

export interface AppState {
  roads: RoadSegment[];
  weights: TopsisWeights;
  budget: number;
  dataSource: 'sample' | 'user';
}

export interface InsightAlert {
  id: string;
  type: 'critical' | 'warning' | 'info' | 'success';
  title: string;
  description: string;
  affectedRoads?: string[];
  metric?: string;
}
