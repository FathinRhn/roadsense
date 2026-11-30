import type { RoadSegment, TopsisWeights, BudgetScenario, CriterionWeight } from '../types';

// ─── Default TOPSIS Weights ───────────────────────────────────────────────────
export const DEFAULT_WEIGHTS: TopsisWeights = {
  damageSeverity: 30,
  dailyTrafficVolume: 25,
  accidentRiskScore: 20,
  publicAccessibility: 15,
  maintenanceCost: 10,
};

// ─── Criterion Definitions ────────────────────────────────────────────────────
export const CRITERIA: CriterionWeight[] = [
  {
    id: 'damageSeverity',
    label: 'Road Damage Severity',
    weight: 30,
    type: 'benefit',
    description: 'Extent of physical damage to road surface (1–100). Higher = more urgent.',
  },
  {
    id: 'dailyTrafficVolume',
    label: 'Daily Traffic Volume',
    weight: 25,
    type: 'benefit',
    description: 'Average vehicles per day. Higher traffic = more economic impact when damaged.',
  },
  {
    id: 'accidentRiskScore',
    label: 'Accident Risk Score',
    weight: 20,
    type: 'benefit',
    description: 'Composite safety risk rating (1–100). Higher = greater safety hazard.',
  },
  {
    id: 'publicAccessibility',
    label: 'Public Accessibility',
    weight: 15,
    type: 'benefit',
    description: 'Importance for public access to services and facilities (1–100).',
  },
  {
    id: 'maintenanceCost',
    label: 'Maintenance Cost',
    weight: 10,
    type: 'cost',
    description: 'Estimated repair cost (IDR). Lower cost = more cost-efficient (cost criterion).',
  },
];

// ─── Budget Scenarios ─────────────────────────────────────────────────────────
export const BUDGET_SCENARIOS: BudgetScenario[] = [
  { id: 'micro',   name: 'Micro Budget — 5B IDR',    budget: 5_000_000_000 },
  { id: 'small',   name: 'Small Budget — 10B IDR',   budget: 10_000_000_000 },
  { id: 'medium',  name: 'Medium Budget — 25B IDR',  budget: 25_000_000_000 },
  { id: 'large',   name: 'Large Budget — 50B IDR',   budget: 50_000_000_000 },
  { id: 'full',    name: 'Full Coverage — 100B IDR', budget: 100_000_000_000 },
];

export const DEFAULT_BUDGET = 25_000_000_000; // 25 billion IDR

// ─── Priority Thresholds (illustrative) ──────────────────────────────────────
// These are illustrative assumptions, not official standards.
export const PRIORITY_THRESHOLDS = {
  critical: 0.75, // preferenceScore >= 0.75
  high:     0.50, // preferenceScore >= 0.50
  medium:   0.25, // preferenceScore >= 0.25
  // below 0.25 = Low
};

// ─── Sample Dataset ───────────────────────────────────────────────────────────
export const SAMPLE_ROADS: RoadSegment[] = [
  {
    id: 'RS-001', name: 'Jl. Sudirman Utama',       district: 'Pusat Kota',
    lengthKm: 4.2, damageSeverity: 85, dailyTrafficVolume: 32000, accidentRiskScore: 78, publicAccessibility: 92, maintenanceCost: 8_500_000_000,
  },
  {
    id: 'RS-002', name: 'Jl. Ahmad Yani',            district: 'Pusat Kota',
    lengthKm: 3.8, damageSeverity: 72, dailyTrafficVolume: 28500, accidentRiskScore: 65, publicAccessibility: 88, maintenanceCost: 6_200_000_000,
  },
  {
    id: 'RS-003', name: 'Jl. Pahlawan Raya',         district: 'Timur',
    lengthKm: 5.1, damageSeverity: 91, dailyTrafficVolume: 15200, accidentRiskScore: 88, publicAccessibility: 76, maintenanceCost: 11_400_000_000,
  },
  {
    id: 'RS-004', name: 'Jl. Diponegoro',            district: 'Barat',
    lengthKm: 2.9, damageSeverity: 45, dailyTrafficVolume: 22000, accidentRiskScore: 42, publicAccessibility: 70, maintenanceCost: 3_800_000_000,
  },
  {
    id: 'RS-005', name: 'Jl. Gatot Subroto',         district: 'Selatan',
    lengthKm: 6.3, damageSeverity: 68, dailyTrafficVolume: 41000, accidentRiskScore: 72, publicAccessibility: 85, maintenanceCost: 9_100_000_000,
  },
  {
    id: 'RS-006', name: 'Jl. Soekarno-Hatta',        district: 'Selatan',
    lengthKm: 7.5, damageSeverity: 55, dailyTrafficVolume: 54000, accidentRiskScore: 58, publicAccessibility: 94, maintenanceCost: 7_600_000_000,
  },
  {
    id: 'RS-007', name: 'Jl. Pemuda Bangsa',         district: 'Utara',
    lengthKm: 3.1, damageSeverity: 93, dailyTrafficVolume: 9800,  accidentRiskScore: 90, publicAccessibility: 62, maintenanceCost: 13_200_000_000,
  },
  {
    id: 'RS-008', name: 'Jl. Merdeka Barat',         district: 'Pusat Kota',
    lengthKm: 2.4, damageSeverity: 38, dailyTrafficVolume: 19500, accidentRiskScore: 35, publicAccessibility: 80, maintenanceCost: 2_900_000_000,
  },
  {
    id: 'RS-009', name: 'Jl. Imam Bonjol',           district: 'Timur',
    lengthKm: 4.7, damageSeverity: 79, dailyTrafficVolume: 17800, accidentRiskScore: 75, publicAccessibility: 73, maintenanceCost: 8_800_000_000,
  },
  {
    id: 'RS-010', name: 'Jl. Kartini Raya',          district: 'Barat',
    lengthKm: 3.5, damageSeverity: 62, dailyTrafficVolume: 26400, accidentRiskScore: 55, publicAccessibility: 68, maintenanceCost: 5_500_000_000,
  },
  {
    id: 'RS-011', name: 'Jl. Hasyim Ashari',         district: 'Utara',
    lengthKm: 2.2, damageSeverity: 88, dailyTrafficVolume: 11200, accidentRiskScore: 82, publicAccessibility: 58, maintenanceCost: 10_100_000_000,
  },
  {
    id: 'RS-012', name: 'Jl. Pangeran Antasari',     district: 'Timur',
    lengthKm: 4.0, damageSeverity: 74, dailyTrafficVolume: 20300, accidentRiskScore: 68, publicAccessibility: 77, maintenanceCost: 7_200_000_000,
  },
  {
    id: 'RS-013', name: 'Jl. Brigjen Katamso',       district: 'Selatan',
    lengthKm: 5.6, damageSeverity: 48, dailyTrafficVolume: 33500, accidentRiskScore: 44, publicAccessibility: 83, maintenanceCost: 4_300_000_000,
  },
  {
    id: 'RS-014', name: 'Jl. Dr. Wahidin',           district: 'Pusat Kota',
    lengthKm: 1.8, damageSeverity: 96, dailyTrafficVolume: 14600, accidentRiskScore: 93, publicAccessibility: 89, maintenanceCost: 15_700_000_000,
  },
  {
    id: 'RS-015', name: 'Jl. Sisingamangaraja',      district: 'Barat',
    lengthKm: 4.9, damageSeverity: 33, dailyTrafficVolume: 38200, accidentRiskScore: 30, publicAccessibility: 72, maintenanceCost: 3_100_000_000,
  },
  {
    id: 'RS-016', name: 'Jl. Yos Sudarso',           district: 'Utara',
    lengthKm: 6.1, damageSeverity: 71, dailyTrafficVolume: 12900, accidentRiskScore: 66, publicAccessibility: 60, maintenanceCost: 8_000_000_000,
  },
  {
    id: 'RS-017', name: 'Jl. Urip Sumoharjo',        district: 'Selatan',
    lengthKm: 3.3, damageSeverity: 82, dailyTrafficVolume: 29700, accidentRiskScore: 79, publicAccessibility: 87, maintenanceCost: 9_600_000_000,
  },
  {
    id: 'RS-018', name: 'Jl. Leimena Barat',         district: 'Timur',
    lengthKm: 2.7, damageSeverity: 57, dailyTrafficVolume: 16400, accidentRiskScore: 52, publicAccessibility: 65, maintenanceCost: 4_900_000_000,
  },
  {
    id: 'RS-019', name: 'Jl. Cokroaminoto',          district: 'Pusat Kota',
    lengthKm: 3.0, damageSeverity: 76, dailyTrafficVolume: 23800, accidentRiskScore: 70, publicAccessibility: 81, maintenanceCost: 7_800_000_000,
  },
  {
    id: 'RS-020', name: 'Jl. Sultan Agung',          district: 'Barat',
    lengthKm: 5.4, damageSeverity: 42, dailyTrafficVolume: 44600, accidentRiskScore: 38, publicAccessibility: 74, maintenanceCost: 3_600_000_000,
  },
];

// ─── CSV Template Headers ─────────────────────────────────────────────────────
export const CSV_TEMPLATE_HEADERS = [
  'id',
  'name',
  'district',
  'lengthKm',
  'damageSeverity',
  'dailyTrafficVolume',
  'accidentRiskScore',
  'publicAccessibility',
  'maintenanceCost',
];

export const CSV_TEMPLATE_EXAMPLE: RoadSegment = {
  id: 'RS-001',
  name: 'Jl. Contoh Raya',
  district: 'Pusat Kota',
  lengthKm: 3.5,
  damageSeverity: 75,
  dailyTrafficVolume: 25000,
  accidentRiskScore: 70,
  publicAccessibility: 80,
  maintenanceCost: 7500000000,
};

export const DISTRICTS = [
  'Pusat Kota', 'Timur', 'Barat', 'Utara', 'Selatan',
];
