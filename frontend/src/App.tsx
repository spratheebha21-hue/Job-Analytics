import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './components/layout/MainLayout';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import JobManagementPage from './pages/JobManagementPage';
import TrendingSkillsPage from './pages/TrendingSkillsPage';
import SalaryAnalyticsPage from './pages/SalaryAnalyticsPage';
import IndustryAnalyticsPage from './pages/IndustryAnalyticsPage';
import LocationAnalyticsPage from './pages/LocationAnalyticsPage';
import ExperienceAnalysisPage from './pages/ExperienceAnalysisPage';
import AITrendsPage from './pages/AITrendsPage';
import SkillGapPage from './pages/SkillGapPage';
import ForecastingPage from './pages/ForecastingPage';
import ReportsPage from './pages/ReportsPage';

const theme = createTheme({
  palette: {
    primary: { main: '#1a237e' },
    secondary: { main: '#f57c00' },
    background: { default: '#f5f5f5' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)',
          borderRadius: 12,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600 },
      },
    },
  },
});

const ProtectedRoute: React.FC<{ children: React.ReactNode; roles?: string[] }> = ({ children, roles }) => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <LoginPage />} />
      <Route path="/signup" element={isAuthenticated ? <Navigate to="/dashboard" /> : <SignupPage />} />
      <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="jobs" element={<ProtectedRoute roles={['admin']}><JobManagementPage /></ProtectedRoute>} />
        <Route path="trending-skills" element={<TrendingSkillsPage />} />
        <Route path="salary-analytics" element={<SalaryAnalyticsPage />} />
        <Route path="industry-analytics" element={<IndustryAnalyticsPage />} />
        <Route path="location-analytics" element={<LocationAnalyticsPage />} />
        <Route path="experience-analysis" element={<ExperienceAnalysisPage />} />
        <Route path="ai-trends" element={<AITrendsPage />} />
        <Route path="skill-gap" element={<SkillGapPage />} />
        <Route path="forecasting" element={<ForecastingPage />} />
        <Route path="reports" element={<ReportsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
