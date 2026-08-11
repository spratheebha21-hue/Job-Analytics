import React, { useEffect, useState } from 'react';
import { Box, Typography, Card, CardContent, Grid } from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, Cell,
} from 'recharts';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getTrendingSkills } from '../api/analytics';
import { COLORS } from '../utils/format';

const TrendingSkillsPage: React.FC = () => {
  const [data, setData] = useState<{ skills: Array<{ skill: string; count: number; percentage: number }>; monthly_trend: Array<{ month: string; skill: string; n: number }> } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await getTrendingSkills();
        setData(result);
      } catch (err) {
        console.error('Failed to load trending skills:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner message="Loading trending skills..." />;
  if (!data) return <Typography>No data available. Run analytics first.</Typography>;

  // Transform monthly trend for multi-line chart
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
        Trending Skills
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Top 10 Skills by Demand
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={data.skills} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="skill" width={110} tick={{ textAnchor: 'start', dx: -100 }} />
                  <Tooltip formatter={(value: any) => [`${value} jobs`, 'Demand']} />
                  <Bar dataKey="count" fill="#1976d2" radius={[0, 4, 4, 0]}>
                    {data.skills.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Skill Demand Percentage
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={data.skills}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="skill" angle={-45} textAnchor="end" height={80} />
                  <YAxis unit="%" />
                  <Tooltip formatter={(value: any) => [`${value}%`, 'Percentage']} />
                  <Bar dataKey="percentage" fill="#388e3c" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Monthly Skill Trend (Top 5)
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {skills.slice(0, 5).map((skill, i) => (
                    <Line key={skill} type="monotone" dataKey={skill}
                      stroke={COLORS[i]} strokeWidth={2} dot={false} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default TrendingSkillsPage;
