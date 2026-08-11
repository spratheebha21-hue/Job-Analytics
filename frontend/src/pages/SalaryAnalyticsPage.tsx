import React, { useEffect, useState } from 'react';
import { Box, Typography, Card, CardContent, Grid } from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, Cell,
} from 'recharts';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatCard from '../components/common/StatCard';
import { getSalaryAnalysis } from '../api/analytics';
import { SalaryData } from '../types';
import { formatCurrency, COLORS } from '../utils/format';
import { AttachMoney as MoneyIcon } from '@mui/icons-material';

const SalaryAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<SalaryData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await getSalaryAnalysis();
        setData(result);
      } catch (err) {
        console.error('Failed to load salary analysis:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner message="Loading salary analytics..." />;
  if (!data) return <Typography>No data available. Run analytics first.</Typography>;

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Salary Analytics
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Average Salary" value={formatCurrency(data.overall.average_salary)}
            icon={<MoneyIcon />} color="#1976d2" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Median Salary" value={formatCurrency(data.overall.median_salary)}
            icon={<MoneyIcon />} color="#388e3c" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Min Salary" value={formatCurrency(data.overall.min_salary)}
            icon={<MoneyIcon />} color="#f57c00" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Max Salary" value={formatCurrency(data.overall.max_salary)}
            icon={<MoneyIcon />} color="#d32f2f" />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Salary by Skill */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Highest Paying Skills
              </Typography>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={data.by_skill} layout="vertical" margin={{ left: 10, right: 30, top: 5, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tickFormatter={(v) => formatCurrency(v)} />
                  <YAxis type="category" dataKey="skill" width={120} tick={{ textAnchor: 'start', dx: -115 }} />
                  <Tooltip formatter={(value: any) => [formatCurrency(value), 'Avg Salary']} />
                  <Bar dataKey="avg_salary" radius={[0, 4, 4, 0]}>
                    {data.by_skill.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Salary by Location */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Salary by Location
              </Typography>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={data.by_location}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="location" />
                  <YAxis tickFormatter={(v) => formatCurrency(v)} />
                  <Tooltip formatter={(value: any) => [formatCurrency(value), 'Avg Salary']} />
                  <Bar dataKey="avg_salary" fill="#1976d2" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Salary by Experience */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Salary by Experience Level
              </Typography>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={data.by_experience}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="experience_level" />
                  <YAxis tickFormatter={(v) => formatCurrency(v)} />
                  <Tooltip formatter={(value: any) => [formatCurrency(value)]} />
                  <Legend />
                  <Line type="monotone" dataKey="avg_salary" stroke="#1976d2" name="Average" strokeWidth={2} />
                  <Line type="monotone" dataKey="median_salary" stroke="#388e3c" name="Median" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Salary by Industry */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Salary by Industry
              </Typography>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={data.by_industry}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="industry" />
                  <YAxis tickFormatter={(v) => formatCurrency(v)} />
                  <Tooltip formatter={(value: any) => [formatCurrency(value), 'Avg Salary']} />
                  <Bar dataKey="avg_salary" fill="#7b1fa2" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SalaryAnalyticsPage;
