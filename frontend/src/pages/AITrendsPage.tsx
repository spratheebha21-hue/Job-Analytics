import React, { useEffect, useState } from 'react';
import { Box, Typography, Card, CardContent, Grid, Chip } from '@mui/material';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, Legend,
} from 'recharts';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatCard from '../components/common/StatCard';
import { getAITrends } from '../api/analytics';
import { AITrendsData } from '../types';
import { COLORS } from '../utils/format';
import { Psychology as AIIcon, TrendingUp as TrendIcon } from '@mui/icons-material';

const AITrendsPage: React.FC = () => {
  const [data, setData] = useState<AITrendsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await getAITrends();
        setData(result);
      } catch (err) {
        console.error('Failed to load AI trends:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner message="Loading AI trends..." />;
  if (!data) return <Typography>No data available. Run analytics first.</Typography>;

  // Transform monthly trend for area chart
  const skills = [...new Set(data.monthly_trend?.map((d) => d.skill) || [])];
  const months = [...new Set(data.monthly_trend?.map((d) => d.month) || [])].sort();
  const trendData = months.map((month) => {
    const entry: Record<string, string | number> = { month };
    skills.forEach((skill) => {
      const found = data.monthly_trend?.find((d) => d.month === month && d.skill === skill);
      entry[skill] = found?.n || 0;
    });
    return entry;
  });

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        AI Hiring Trends
      </Typography>

      {/* Summary */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard title="Total AI Jobs" value={data.total_ai_jobs}
            icon={<AIIcon />} color="#7b1fa2" />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard title="AI Adoption Rate" value={`${data.ai_adoption_rate}%`}
            icon={<TrendIcon />} color="#1976d2" />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard title="AI Skills Tracked" value={data.ai_skills_demand?.length || 0}
            icon={<AIIcon />} color="#388e3c" />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* AI Skill Demand */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                AI Skill Demand
              </Typography>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={data.ai_skills_demand}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="skill" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="demand_count" radius={[4, 4, 0, 0]}>
                    {data.ai_skills_demand.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* AI by Location */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                AI Jobs by Location
              </Typography>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={data.by_location} layout="vertical" margin={{ left: 10, right: 30, top: 5, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="location" width={100} tick={{ textAnchor: 'start', dx: -95 }} />
                  <Tooltip />
                  <Bar dataKey="ai_job_count" fill="#7b1fa2" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Monthly AI Trend - Area Chart */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                AI Hiring Trend Over Time
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {skills.slice(0, 6).map((skill, i) => (
                    <Area key={skill} type="monotone" dataKey={skill}
                      stackId="1" stroke={COLORS[i]} fill={COLORS[i]} fillOpacity={0.6} />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AITrendsPage;
