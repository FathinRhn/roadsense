import Papa from 'papaparse';
import type { RoadSegment } from '../types';
import { CSV_TEMPLATE_HEADERS, CSV_TEMPLATE_EXAMPLE } from '../constants';

// ─── Formatting ───────────────────────────────────────────────────────────────

export function formatCurrency(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(1)}B`;
  }
  if (amount >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(0)}M`;
  }
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

export function formatFullCurrency(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

export function formatNumber(n: number, decimals = 1): string {
  return n.toFixed(decimals);
}

export function formatPct(n: number, decimals = 1): string {
  return `${n.toFixed(decimals)}%`;
}

export function formatTraffic(n: number): string {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1)}K`;
  }
  return n.toLocaleString('id-ID');
}

// ─── CSV Export ───────────────────────────────────────────────────────────────

export function exportRoadsToCSV(roads: RoadSegment[]): void {
  const csv = Papa.unparse(roads.map(r => ({
    id:                   r.id,
    name:                 r.name,
    district:             r.district,
    lengthKm:             r.lengthKm,
    damageSeverity:       r.damageSeverity,
    dailyTrafficVolume:   r.dailyTrafficVolume,
    accidentRiskScore:    r.accidentRiskScore,
    publicAccessibility:  r.publicAccessibility,
    maintenanceCost:      r.maintenanceCost,
  })));

  downloadFile(csv, 'roadsense_roads.csv', 'text/csv');
}

export function exportTemplateCSV(): void {
  const csv = Papa.unparse([
    Object.fromEntries(CSV_TEMPLATE_HEADERS.map(h => [h, ''])),
    {
      id:                  CSV_TEMPLATE_EXAMPLE.id,
      name:                CSV_TEMPLATE_EXAMPLE.name,
      district:            CSV_TEMPLATE_EXAMPLE.district,
      lengthKm:            CSV_TEMPLATE_EXAMPLE.lengthKm,
      damageSeverity:      CSV_TEMPLATE_EXAMPLE.damageSeverity,
      dailyTrafficVolume:  CSV_TEMPLATE_EXAMPLE.dailyTrafficVolume,
      accidentRiskScore:   CSV_TEMPLATE_EXAMPLE.accidentRiskScore,
      publicAccessibility: CSV_TEMPLATE_EXAMPLE.publicAccessibility,
      maintenanceCost:     CSV_TEMPLATE_EXAMPLE.maintenanceCost,
    },
  ]);
  downloadFile(csv, 'roadsense_template.csv', 'text/csv');
}

function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── CSV Parsing and Validation ───────────────────────────────────────────────

export interface ParseResult {
  roads: RoadSegment[];
  errors: string[];
}

export function parseRoadsFromCSV(file: File): Promise<ParseResult> {
  return new Promise(resolve => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const errors: string[] = [];
        const roads: RoadSegment[] = [];

        (result.data as Record<string, string>[]).forEach((row, idx) => {
          const lineNum = idx + 2; // 1-based, +1 for header

          const id   = String(row.id ?? '').trim();
          const name = String(row.name ?? '').trim();
          const district = String(row.district ?? '').trim();

          if (!id)       errors.push(`Row ${lineNum}: missing "id"`);
          if (!name)     errors.push(`Row ${lineNum}: missing "name"`);
          if (!district) errors.push(`Row ${lineNum}: missing "district"`);

          const lengthKm           = parseFloat(row.lengthKm);
          const damageSeverity      = parseFloat(row.damageSeverity);
          const dailyTrafficVolume  = parseFloat(row.dailyTrafficVolume);
          const accidentRiskScore   = parseFloat(row.accidentRiskScore);
          const publicAccessibility = parseFloat(row.publicAccessibility);
          const maintenanceCost     = parseFloat(row.maintenanceCost);

          if (isNaN(lengthKm) || lengthKm <= 0)
            errors.push(`Row ${lineNum}: "lengthKm" must be a positive number`);
          if (isNaN(damageSeverity) || damageSeverity < 1 || damageSeverity > 100)
            errors.push(`Row ${lineNum}: "damageSeverity" must be 1–100`);
          if (isNaN(dailyTrafficVolume) || dailyTrafficVolume < 0)
            errors.push(`Row ${lineNum}: "dailyTrafficVolume" must be a non-negative number`);
          if (isNaN(accidentRiskScore) || accidentRiskScore < 1 || accidentRiskScore > 100)
            errors.push(`Row ${lineNum}: "accidentRiskScore" must be 1–100`);
          if (isNaN(publicAccessibility) || publicAccessibility < 1 || publicAccessibility > 100)
            errors.push(`Row ${lineNum}: "publicAccessibility" must be 1–100`);
          if (isNaN(maintenanceCost) || maintenanceCost <= 0)
            errors.push(`Row ${lineNum}: "maintenanceCost" must be a positive number`);

          if (id && name && district &&
              !isNaN(lengthKm) && !isNaN(damageSeverity) &&
              !isNaN(dailyTrafficVolume) && !isNaN(accidentRiskScore) &&
              !isNaN(publicAccessibility) && !isNaN(maintenanceCost)) {
            roads.push({
              id, name, district, lengthKm,
              damageSeverity, dailyTrafficVolume,
              accidentRiskScore, publicAccessibility, maintenanceCost,
            });
          }
        });

        // Check for parse errors from PapaParse itself
        result.errors.forEach(e => errors.push(`CSV parse error: ${e.message}`));

        resolve({ roads, errors });
      },
      error: (err) => {
        resolve({ roads: [], errors: [`Failed to read file: ${err.message}`] });
      },
    });
  });
}

// ─── Road Validation ─────────────────────────────────────────────────────────

export function validateRoad(road: Partial<RoadSegment>): string[] {
  const errors: string[] = [];
  if (!road.id?.trim())   errors.push('Road ID is required');
  if (!road.name?.trim()) errors.push('Road name is required');
  if (!road.district?.trim()) errors.push('District is required');
  if (!road.lengthKm || road.lengthKm <= 0) errors.push('Length must be greater than 0');
  if (!road.damageSeverity || road.damageSeverity < 1 || road.damageSeverity > 100)
    errors.push('Damage severity must be 1–100');
  if (!road.dailyTrafficVolume || road.dailyTrafficVolume < 0)
    errors.push('Daily traffic volume must be 0 or greater');
  if (!road.accidentRiskScore || road.accidentRiskScore < 1 || road.accidentRiskScore > 100)
    errors.push('Accident risk score must be 1–100');
  if (!road.publicAccessibility || road.publicAccessibility < 1 || road.publicAccessibility > 100)
    errors.push('Public accessibility must be 1–100');
  if (!road.maintenanceCost || road.maintenanceCost <= 0)
    errors.push('Maintenance cost must be greater than 0');
  return errors;
}

// ─── Color utilities ──────────────────────────────────────────────────────────
export function getSeverityColor(value: number): string {
  if (value >= 80) return '#ef4444'; // red
  if (value >= 60) return '#f97316'; // orange
  if (value >= 40) return '#eab308'; // yellow
  return '#22c55e';                  // green
}

export function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'Critical': return '#ef4444';
    case 'High':     return '#f97316';
    case 'Medium':   return '#eab308';
    case 'Low':      return '#22c55e';
    default:         return '#94a3b8';
  }
}

export function getPriorityBgClass(priority: string): string {
  switch (priority) {
    case 'Critical': return 'badge-critical';
    case 'High':     return 'badge-high';
    case 'Medium':   return 'badge-medium';
    case 'Low':      return 'badge-low';
    default:         return 'badge-low';
  }
}

// ─── Misc ─────────────────────────────────────────────────────────────────────
export function generateId(): string {
  return `RS-${Date.now().toString(36).toUpperCase()}`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
