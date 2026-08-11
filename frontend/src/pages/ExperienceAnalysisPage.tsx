import React, { useEffect, useState } from 'react';
import { Box, Typography, Card, CardContent, Grid } from '@mui/material';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getExperienceAnalysis } from '../api/analytics';
import { ExperienceData } from '../types';
import { formatCurrency, COLORS } from '../utils/format';

const ExperienceAnalysisPage: React.FC = () => {
  const [data, setData] = useState<ExperienceData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await getExperienceAnalysis();
        setData(result);
      } catch (err) {
        console.error('Failed to load experience analysis:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner message="Loading experience analysis..." />;
  if (!data) return <Typography>No data available. Run analytics first.</Typography>;

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Experience Analysis
      </Typography>

      <Grid container spacing={3}>
        {/* Donut Chart */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Experience Distribution
              </Typography>
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={data.distribution}
                    dataKey="job_count"
                    nameKey="experience_level"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={130}
                    label={({ experience_level, percentage }: any) => `${experience_level} (${percentage}%)`}
                  >
                    {data.distribution.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Salary by Experience */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Salary Range by Experience
              </Typography>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={data.salary}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="experience_level" />
                  <YAxis tickFormatter={(v) => formatCurrency(v)} />
                  <Tooltip formatter={(value: any) => [formatCurrency(value)]} />
                  <Legend />
                  <Bar dataKey="min_salary" fill="#90caf9" name="Min Salary" />
                  <Bar dataKey="avg_salary" fill="#1976d2" name="Avg Salary" />
                  <Bar dataKey="max_salary" fill="#0d47a1" name="Max Salary" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Top Skills by Experience */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Top Skills by Experience Level
              </Typography>
              <Grid container spacing={2}>
                {['Fresher', 'Junior', 'Mid', 'Senior'].map((level) => {
                  const skills = data.top_skills?.filter((s) => s.experience_level === level) || [];
                  return (
                    <Grid item xs={12} md={3} key={level}>
                      <Box sx={{ p: 2, bgcolor: '#f5f5f5', borderRadius: 2 }}>
                        <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                          {level}
                        </Typography>
                        {skills.slice(0, 5).map((s) => (
                          <Box key={s.skill} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                            <Typography variant="body2">{s.skill}</Typography>
                            <Typography variant="body2" color="primary">{s.n}</Typography>
                          </Box>
                        ))}
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ExperienceAnalysisPage;
