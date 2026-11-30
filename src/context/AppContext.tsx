import React, { createContext, useContext, useEffect, useMemo, useReducer, useCallback } from 'react';
import type { RoadSegment, TopsisWeights, TopsisCalculationDetails } from '../types';
import { DEFAULT_WEIGHTS, SAMPLE_ROADS, DEFAULT_BUDGET } from '../constants';
import { runTopsis } from '../lib/topsis';

// ─── State Shape ──────────────────────────────────────────────────────────────

interface AppState {
  roads: RoadSegment[];
  weights: TopsisWeights;
  budget: number;
  dataSource: 'sample' | 'user';
}

const STORAGE_KEY = 'roadsense_state';

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      // Validate structure before using
      if (parsed.roads && parsed.weights && parsed.budget) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    roads:      SAMPLE_ROADS,
    weights:    DEFAULT_WEIGHTS,
    budget:     DEFAULT_BUDGET,
    dataSource: 'sample',
  };
}

function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors (e.g. private mode quota)
  }
}

// ─── Actions ──────────────────────────────────────────────────────────────────

type Action =
  | { type: 'SET_ROADS';   payload: { roads: RoadSegment[]; source: 'sample' | 'user' } }
  | { type: 'ADD_ROAD';    payload: RoadSegment }
  | { type: 'UPDATE_ROAD'; payload: RoadSegment }
  | { type: 'DELETE_ROAD'; payload: string }   // road id
  | { type: 'SET_WEIGHTS'; payload: TopsisWeights }
  | { type: 'RESET_WEIGHTS' }
  | { type: 'SET_BUDGET';  payload: number }
  | { type: 'CLEAR_DATA' };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_ROADS':
      return { ...state, roads: action.payload.roads, dataSource: action.payload.source };
    case 'ADD_ROAD':
      return { ...state, roads: [...state.roads, action.payload], dataSource: 'user' };
    case 'UPDATE_ROAD':
      return {
        ...state,
        roads: state.roads.map(r => r.id === action.payload.id ? action.payload : r),
        dataSource: 'user',
      };
    case 'DELETE_ROAD':
      return {
        ...state,
        roads: state.roads.filter(r => r.id !== action.payload),
        dataSource: state.roads.length <= 1 ? 'sample' : 'user',
      };
    case 'SET_WEIGHTS':
      return { ...state, weights: action.payload };
    case 'RESET_WEIGHTS':
      return { ...state, weights: DEFAULT_WEIGHTS };
    case 'SET_BUDGET':
      return { ...state, budget: action.payload };
    case 'CLEAR_DATA':
      return { ...state, roads: [], dataSource: 'user' };
    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface AppContextValue extends AppState {
  topsisResult:  TopsisCalculationDetails;
  // Actions
  setRoads:      (roads: RoadSegment[], source: 'sample' | 'user') => void;
  addRoad:       (road: RoadSegment) => void;
  updateRoad:    (road: RoadSegment) => void;
  deleteRoad:    (id: string) => void;
  setWeights:    (w: TopsisWeights) => void;
  resetWeights:  () => void;
  setBudget:     (b: number) => void;
  clearData:     () => void;
  loadSample:    () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  // Persist on every state change
  useEffect(() => { saveState(state); }, [state]);

  // Recalculate TOPSIS whenever roads or weights change
  const topsisResult = useMemo(
    () => runTopsis(state.roads, state.weights),
    [state.roads, state.weights],
  );

  const setRoads     = useCallback((roads: RoadSegment[], source: 'sample' | 'user') =>
    dispatch({ type: 'SET_ROADS', payload: { roads, source } }), []);
  const addRoad      = useCallback((road: RoadSegment)  => dispatch({ type: 'ADD_ROAD',    payload: road }),  []);
  const updateRoad   = useCallback((road: RoadSegment)  => dispatch({ type: 'UPDATE_ROAD', payload: road }),  []);
  const deleteRoad   = useCallback((id: string)         => dispatch({ type: 'DELETE_ROAD', payload: id }),    []);
  const setWeights   = useCallback((w: TopsisWeights)   => dispatch({ type: 'SET_WEIGHTS', payload: w }),     []);
  const resetWeights = useCallback(()                   => dispatch({ type: 'RESET_WEIGHTS' }),               []);
  const setBudget    = useCallback((b: number)          => dispatch({ type: 'SET_BUDGET',  payload: b }),     []);
  const clearData    = useCallback(()                   => dispatch({ type: 'CLEAR_DATA' }),                   []);
  const loadSample   = useCallback(() =>
    dispatch({ type: 'SET_ROADS', payload: { roads: SAMPLE_ROADS, source: 'sample' } }), []);

  const value: AppContextValue = {
    ...state,
    topsisResult,
    setRoads, addRoad, updateRoad, deleteRoad,
    setWeights, resetWeights, setBudget, clearData, loadSample,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
