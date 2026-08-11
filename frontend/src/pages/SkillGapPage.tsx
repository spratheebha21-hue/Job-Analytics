import React, { useEffect, useState } from 'react';
import { Box, Typography, Card, CardContent, Grid, Chip } from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis, Cell, Legend,
} from 'recharts';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getSkillGap } from '../api/analytics';
import { SkillGapData } from '../types';
import { COLORS } from '../utils/format';

const getGapColor = (category: string) => {
  switch (category) {
    case 'Critical Gap': return '#d32f2f';
    case 'Moderate Gap': return '#f57c00';
    case 'Slight Gap': return '#fbc02d';
    default: return '#388e3c';
  }
};

const SkillGapPage: React.FC = () => {
  const [data, setData] = useState<SkillGapData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await getSkillGap();
        setData(result);
      } catch (err) {
        console.error('Failed to load skill gap analysis:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner message="Loading skill gap analysis..." />;
  if (!data) return <Typography>No data available. Run analytics first.</Typography>;

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Skill Gap Analysis
      </Typography>

      <Grid container spacing={3}>
        {/* Gap Overview */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Skill Demand vs Supply
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={data.skill_gaps?.slice(0, 15)} layout="vertical" margin={{ left: 10, right: 30, top: 5, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="skill" width={120} tick={{ textAnchor: 'start', dx: -115 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="demand_pct" fill="#1976d2" name="Demand %" />
                  <Bar dataKey="supply_score" fill="#388e3c" name="Supply Score" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Critical Gaps */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Gap Categories
              </Typography>
              <Box sx={{ mt: 2 }}>
                {data.skill_gaps?.slice(0, 12).map((item) => (
                  <Box key={item.skill} sx={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    py: 1, borderBottom: '1px solid #f0f0f0',
                  }}>
                    <Typography variant="body2">{item.skill}</Typography>
                    <Chip
                      label={item.gap_category}
                      size="small"
                      sx={{
                        bgcolor: `${getGapColor(item.gap_category)}15`,
                        color: getGapColor(item.gap_category),
                        fontWeight: 600,
                        fontSize: '0.7rem',
                      }}
                    />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Gap Percentage Chart */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Gap Percentage (Demand - Supply)
              </Typography>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={data.skill_gaps?.slice(0, 15)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="skill" angle={-45} textAnchor="end" height={80} />
                  <YAxis label={{ value: 'Gap %', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Bar dataKey="gap_percentage" radius={[4, 4, 0, 0]}>
                    {data.skill_gaps?.slice(0, 15).map((item, i) => (
                      <Cell key={i} fill={getGapColor(item.gap_category)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SkillGapPage;
