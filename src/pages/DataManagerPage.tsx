import { useState, useRef, useCallback } from 'react';
import {
  Plus, Upload, Download, FileText, Search, Filter,
  Edit2, Trash2, RefreshCw, AlertCircle, CheckCircle, X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { RoadSegment } from '../types';
import { validateRoad, parseRoadsFromCSV, exportRoadsToCSV, exportTemplateCSV, formatCurrency, generateId } from '../lib/utils';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { SeverityBar } from '../components/ui/Badges';
import { DISTRICTS } from '../constants';

// ─── Road Form ────────────────────────────────────────────────────────────────

interface RoadFormData {
  id: string; name: string; district: string;
  lengthKm: string; damageSeverity: string; dailyTrafficVolume: string;
  accidentRiskScore: string; publicAccessibility: string; maintenanceCost: string;
}

const EMPTY_FORM: RoadFormData = {
  id: '', name: '', district: 'Pusat Kota',
  lengthKm: '', damageSeverity: '', dailyTrafficVolume: '',
  accidentRiskScore: '', publicAccessibility: '', maintenanceCost: '',
};

function formToRoad(f: RoadFormData): RoadSegment {
  return {
    id: f.id.trim(), name: f.name.trim(), district: f.district.trim(),
    lengthKm:           parseFloat(f.lengthKm),
    damageSeverity:     parseFloat(f.damageSeverity),
    dailyTrafficVolume: parseFloat(f.dailyTrafficVolume),
    accidentRiskScore:  parseFloat(f.accidentRiskScore),
    publicAccessibility:parseFloat(f.publicAccessibility),
    maintenanceCost:    parseFloat(f.maintenanceCost),
  };
}

function roadToForm(r: RoadSegment): RoadFormData {
  return {
    id: r.id, name: r.name, district: r.district,
    lengthKm:            String(r.lengthKm),
    damageSeverity:      String(r.damageSeverity),
    dailyTrafficVolume:  String(r.dailyTrafficVolume),
    accidentRiskScore:   String(r.accidentRiskScore),
    publicAccessibility: String(r.publicAccessibility),
    maintenanceCost:     String(r.maintenanceCost),
  };
}

interface RoadFormProps {
  initial?: RoadFormData;
  onSave: (road: RoadSegment) => void;
  onCancel: () => void;
  existingIds: string[];
  isEdit?: boolean;
}

function RoadForm({ initial = EMPTY_FORM, onSave, onCancel, existingIds, isEdit }: RoadFormProps) {
  const [form, setForm] = useState<RoadFormData>({ ...initial });
  const [errors, setErrors] = useState<string[]>([]);

  const set = (field: keyof RoadFormData, value: string) =>
    setForm(f => ({ ...f, [field]: value }));

  const handleSave = () => {
    const road = formToRoad(form);
    const errs = validateRoad(road);
    if (!isEdit && existingIds.includes(road.id)) {
      errs.push(`Road ID "${road.id}" already exists`);
    }
    if (errs.length) { setErrors(errs); return; }
    onSave(road);
  };

  const fields: Array<{ key: keyof RoadFormData; label: string; type: string; min?: string; max?: string; placeholder?: string }> = [
    { key: 'id',                 label: 'Road ID',                type: 'text',   placeholder: 'RS-001' },
    { key: 'name',               label: 'Road Name',              type: 'text',   placeholder: 'Jl. Contoh Raya' },
    { key: 'lengthKm',           label: 'Length (km)',            type: 'number', min: '0.1',  placeholder: '3.5' },
    { key: 'damageSeverity',     label: 'Damage Severity (1–100)',type: 'number', min: '1', max: '100', placeholder: '75' },
    { key: 'dailyTrafficVolume', label: 'Daily Traffic (veh/day)',type: 'number', min: '0',    placeholder: '25000' },
    { key: 'accidentRiskScore',  label: 'Accident Risk (1–100)',  type: 'number', min: '1', max: '100', placeholder: '70' },
    { key: 'publicAccessibility',label: 'Accessibility (1–100)', type: 'number', min: '1', max: '100', placeholder: '80' },
    { key: 'maintenanceCost',    label: 'Maintenance Cost (IDR)', type: 'number', min: '1',    placeholder: '7500000000' },
  ];

  return (
    <div className="space-y-4">
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <ul className="text-xs text-red-700 space-y-0.5">
              {errors.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* District select */}
        <div className="sm:col-span-2">
          <label className="label">District</label>
          <select
            value={form.district}
            onChange={e => set('district', e.target.value)}
            className="input-field"
          >
            {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
            <option value="__custom">Other (type below)</option>
          </select>
          {form.district === '__custom' && (
            <input
              type="text"
              className="input-field mt-1"
              placeholder="Enter district name"
              onChange={e => set('district', e.target.value)}
            />
          )}
        </div>

        {fields.map(f => (
          <div key={f.key}>
            <label className="label">{f.label}</label>
            <input
              type={f.type}
              value={form[f.key]}
              onChange={e => set(f.key, e.target.value)}
              min={f.min}
              max={f.max}
              placeholder={f.placeholder}
              className="input-field"
              disabled={isEdit && f.key === 'id'}
            />
          </div>
        ))}
      </div>

      <div className="flex gap-2 justify-end pt-2 border-t border-slate-100">
        <button className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button className="btn-primary" onClick={handleSave}>
          {isEdit ? 'Save Changes' : 'Add Road'}
        </button>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function DataManagerPage() {
  const { roads, addRoad, updateRoad, deleteRoad, setRoads, loadSample } = useApp();

  const [search, setSearch]   = useState('');
  const [district, setDistrict] = useState('All');
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editTarget, setEditTarget] = useState<RoadSegment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RoadSegment | null>(null);
  const [importResult, setImportResult] = useState<{ errors: string[]; count: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const districts = ['All', ...Array.from(new Set(roads.map(r => r.district))).sort()];

  const filtered = roads.filter(r => {
    const matchSearch = search === '' || [r.name, r.id, r.district].some(
      s => s.toLowerCase().includes(search.toLowerCase())
    );
    const matchDistrict = district === 'All' || r.district === district;
    return matchSearch && matchDistrict;
  });

  const handleImport = useCallback(async (file: File) => {
    const { roads: imported, errors } = await parseRoadsFromCSV(file);
    setImportResult({ errors, count: imported.length });
    if (imported.length > 0) {
      setRoads([...roads, ...imported], 'user');
    }
  }, [roads, setRoads]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImport(file);
    e.target.value = '';
  };

  const openEdit = (road: RoadSegment) => {
    setEditTarget(road);
    setModalMode('edit');
  };

  const handleSaveNew = (road: RoadSegment) => {
    addRoad(road);
    setModalMode(null);
  };

  const handleSaveEdit = (road: RoadSegment) => {
    updateRoad(road);
    setModalMode(null);
    setEditTarget(null);
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      deleteRoad(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Import result banner */}
      {importResult && (
        <div className={`flex items-start gap-3 p-4 rounded-xl border ${
          importResult.errors.length > 0
            ? 'bg-yellow-50 border-yellow-200'
            : 'bg-green-50 border-green-200'
        }`}>
          {importResult.errors.length > 0
            ? <AlertCircle className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
            : <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
          }
          <div className="flex-1 text-xs">
            <p className="font-semibold text-slate-800">
              {importResult.count > 0
                ? `${importResult.count} road(s) imported successfully`
                : 'Import failed — no valid rows found'
              }
            </p>
            {importResult.errors.length > 0 && (
              <ul className="mt-1 text-yellow-700 space-y-0.5">
                {importResult.errors.slice(0, 5).map((e, i) => <li key={i}>{e}</li>)}
                {importResult.errors.length > 5 && <li>…and {importResult.errors.length - 5} more errors</li>}
              </ul>
            )}
          </div>
          <button onClick={() => setImportResult(null)} className="text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          {/* Search + filter */}
          <div className="flex flex-col sm:flex-row gap-2 flex-1">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search roads…"
                className="input-field pl-9"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <select
                value={district}
                onChange={e => setDistrict(e.target.value)}
                className="input-field pl-9 pr-8 w-full sm:w-auto"
              >
                {districts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            <button className="btn-secondary text-xs py-1.5" onClick={loadSample}>
              <RefreshCw className="w-3.5 h-3.5" />
              Load Sample
            </button>
            <button className="btn-secondary text-xs py-1.5" onClick={exportTemplateCSV}>
              <FileText className="w-3.5 h-3.5" />
              CSV Template
            </button>
            <button
              className="btn-secondary text-xs py-1.5"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="w-3.5 h-3.5" />
              Import CSV
            </button>
            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFileChange} />
            <button
              className="btn-secondary text-xs py-1.5"
              onClick={() => exportRoadsToCSV(roads)}
              disabled={roads.length === 0}
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button className="btn-primary text-xs py-1.5" onClick={() => setModalMode('add')}>
              <Plus className="w-3.5 h-3.5" />
              Add Road
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-500 mt-3">
          Showing {filtered.length} of {roads.length} records
        </p>
      </div>

      {/* Table */}
      {roads.length === 0 ? (
        <EmptyState
          title="No road records"
          description="Add roads manually, import a CSV, or load the sample dataset to get started."
          action={
            <div className="flex gap-2">
              <button className="btn-primary" onClick={() => setModalMode('add')}>
                <Plus className="w-4 h-4" /> Add Road
              </button>
              <button className="btn-secondary" onClick={loadSample}>
                <RefreshCw className="w-4 h-4" /> Load Sample
              </button>
            </div>
          }
        />
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead>
                <tr>
                  {['Road ID', 'Name', 'District', 'Length', 'Damage', 'Traffic', 'Accident Risk', 'Accessibility', 'Cost', 'Actions'].map(h => (
                    <th key={h} className="table-header first:pl-5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(r => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="table-cell pl-5 font-mono text-xs text-slate-500">{r.id}</td>
                    <td className="table-cell font-medium text-slate-800 max-w-[160px] truncate">{r.name}</td>
                    <td className="table-cell">{r.district}</td>
                    <td className="table-cell tabular-nums">{r.lengthKm} km</td>
                    <td className="table-cell min-w-[100px]"><SeverityBar value={r.damageSeverity} /></td>
                    <td className="table-cell tabular-nums">{r.dailyTrafficVolume.toLocaleString()}</td>
                    <td className="table-cell"><SeverityBar value={r.accidentRiskScore} /></td>
                    <td className="table-cell tabular-nums">{r.publicAccessibility}</td>
                    <td className="table-cell text-xs tabular-nums">{formatCurrency(r.maintenanceCost)}</td>
                    <td className="table-cell">
                      <div className="flex gap-1">
                        <button
                          onClick={() => openEdit(r)}
                          className="p-1.5 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(r)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-slate-400">No roads match your search.</div>
          )}
        </div>
      )}

      {/* Add Modal */}
      <Modal
        open={modalMode === 'add'}
        onClose={() => setModalMode(null)}
        title="Add New Road"
        size="lg"
      >
        <RoadForm
          initial={{ ...EMPTY_FORM, id: generateId() }}
          onSave={handleSaveNew}
          onCancel={() => setModalMode(null)}
          existingIds={roads.map(r => r.id)}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={modalMode === 'edit' && !!editTarget}
        onClose={() => { setModalMode(null); setEditTarget(null); }}
        title="Edit Road Record"
        size="lg"
      >
        {editTarget && (
          <RoadForm
            initial={roadToForm(editTarget)}
            onSave={handleSaveEdit}
            onCancel={() => { setModalMode(null); setEditTarget(null); }}
            existingIds={roads.map(r => r.id)}
            isEdit
          />
        )}
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Road Record"
        size="sm"
      >
        <p className="text-sm text-slate-600 mb-4">
          Are you sure you want to delete <span className="font-semibold">{deleteTarget?.name}</span>? This action cannot be undone.
        </p>
        <div className="flex gap-2 justify-end">
          <button className="btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button className="btn-danger" onClick={confirmDelete}>Delete</button>
        </div>
      </Modal>
    </div>
  );
}
