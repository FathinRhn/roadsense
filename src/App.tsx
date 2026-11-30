import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/layout/Layout';
import DashboardPage from './pages/DashboardPage';
import DataManagerPage from './pages/DataManagerPage';
import RankingsPage from './pages/RankingsPage';
import BudgetSimPage from './pages/BudgetSimPage';
import InsightsPage from './pages/InsightsPage';
import MethodologyPage from './pages/MethodologyPage';

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="/data" element={<DataManagerPage />} />
            <Route path="/rankings" element={<RankingsPage />} />
            <Route path="/budget" element={<BudgetSimPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/methodology" element={<MethodologyPage />} />
            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AppProvider>
    </BrowserRouter>
  );
}
