import React, { useEffect, useState } from 'react';
import { Grid, Typography, Card, CardContent, Box, Button, Alert } from '@mui/material';
import {
  Work as WorkIcon,
  Business as BusinessIcon,
  AttachMoney as MoneyIcon,
  Code as SkillIcon,
  Factory as IndustryIcon,
  LocationOn as LocationIcon,
  TrendingUp as ForecastIcon,
  PlayArrow as RunIcon,
} from '@mui/icons-material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import StatCard from '../components/common/StatCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getDashboardSummary, getTrendingSkills, getIndustryAnalysis, runAnalytics } from '../api/analytics';
import { DashboardSummary } from '../types';
import { formatCurrency, COLORS } from '../utils/format';
import { useAuth } from '../context/AuthContext';

const DashboardPage: React.FC = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [trendingSkills, setTrendingSkills] = useState<Array<{ skill: string; count: number }>>([]);
  const [industryData, setIndustryData] = useState<Array<{ industry: string; job_count: number; percentage: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [runningAnalytics, setRunningAnalytics] = useState(false);
  const [message, setMessage] = useState('');
  const { hasRole } = useAuth();

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [summaryData, skills, industry] = await Promise.all([
        getDashboardSummary(),
        getTrendingSkills().catch(() => null),
        getIndustryAnalysis().catch(() => null),
      ]);
      setSummary(summaryData);
      if (skills?.skills) {
        setTrendingSkills(skills.skills.slice(0, 8));
      }
      if (industry?.industries) {
        setIndustryData(industry.industries);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunAnalytics = async () => {
    setRunningAnalytics(true);
    setMessage('');
    try {
      await runAnalytics();
      setMessage('Analytics completed successfully! Refreshing data...');
      await loadDashboard();
    } catch {
      setMessage('Failed to run analytics. Make sure R API is running.');
    } finally {
      setRunningAnalytics(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          Dashboard
        </Typography>
        {hasRole(['admin']) && (
          <Button
            variant="contained"
            startIcon={<RunIcon />}
            onClick={handleRunAnalytics}
            disabled={runningAnalytics}
            sx={{ bgcolor: '#1a237e', '&:hover': { bgcolor: '#283593' } }}
          >
            {runningAnalytics ? 'Running...' : 'Run Analytics'}
          </Button>
        )}
      </Box>

      {message && (
        <Alert severity={message.includes('Failed') ? 'error' : 'success'} sx={{ mb: 3 }}>
          {message}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Jobs"
            value={summary?.total_jobs?.toLocaleString() || '0'}
            icon={<WorkIcon />}
            color="#1976d2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Companies"
            value={summary?.total_companies?.toLocaleString() || '0'}
            icon={<BusinessIcon />}
            color="#388e3c"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Average Salary"
            value={summary ? formatCurrency(summary.average_salary) : '₹0'}
            icon={<MoneyIcon />}
            color="#f57c00"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Top Skill"
            value={summary?.most_demanded_skill || '-'}
            icon={<SkillIcon />}
            color="#7b1fa2"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Top Industry"
            value={summary?.top_industry || '-'}
            icon={<IndustryIcon />}
            color="#0097a7"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Top Location"
            value={summary?.top_location || '-'}
            icon={<LocationIcon />}
            color="#d32f2f"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Forecasted Top Skill"
            value={summary?.forecasted_top_skill || '-'}
            icon={<ForecastIcon />}
            color="#689f38"
          />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Trending Skills
              </Typography>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={trendingSkills} layout="vertical" margin={{ left: 20, right: 20, top: 5, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="skill" width={90} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#1976d2" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Industry Breakdown
              </Typography>
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={industryData}
                    dataKey="job_count"
                    nameKey="industry"
                    cx="50%"
                    cy="45%"
                    outerRadius={100}
                    label={({ percentage }: any) => `${percentage}%`}
                    labelLine={false}
                  >
                    {industryData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any, name: any) => [`${value} jobs`, name]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;
