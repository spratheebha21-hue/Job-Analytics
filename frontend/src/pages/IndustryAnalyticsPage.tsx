import React, { useEffect, useState } from 'react';
import { Box, Typography, Card, CardContent, Grid } from '@mui/material';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getIndustryAnalysis } from '../api/analytics';
import { IndustryData } from '../types';
import { COLORS } from '../utils/format';

const IndustryAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<IndustryData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await getIndustryAnalysis();
        setData(result);
      } catch (err) {
        console.error('Failed to load industry analysis:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner message="Loading industry analytics..." />;
  if (!data) return <Typography>No data available. Run analytics first.</Typography>;

  // Transform monthly trend
  const industries = [...new Set(data.monthly_trend?.map((d) => d.industry) || [])];
  const months = [...new Set(data.monthly_trend?.map((d) => d.month) || [])].sort();
  const trendData = months.map((month) => {
    const entry: Record<string, string | number> = { month };
    industries.forEach((ind) => {
      const found = data.monthly_trend?.find((d) => d.month === month && d.industry === ind);
      entry[ind] = found?.n || 0;
    });
    return entry;
  });

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Industry Analytics
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Industry Breakdown
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <PieChart>
                  <Pie
                    data={data.industries}
                    dataKey="job_count"
                    nameKey="industry"
                    cx="50%"
                    cy="50%"
                    outerRadius={140}
                    label={({ industry, percentage }: any) => `${industry} (${percentage}%)`}
                  >
                    {data.industries.map((_, i) => (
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

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Industry Demand Distribution
              </Typography>
              <Box sx={{ p: 2 }}>
                {data.industries.map((ind, i) => (
                  <Box key={ind.industry} sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2">{ind.industry}</Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {ind.job_count} jobs ({ind.percentage}%)
                      </Typography>
                    </Box>
                    <Box sx={{
                      height: 8, bgcolor: '#e0e0e0', borderRadius: 4, overflow: 'hidden'
                    }}>
                      <Box sx={{
                        height: '100%', width: `${ind.percentage}%`,
                        bgcolor: COLORS[i % COLORS.length], borderRadius: 4,
                      }} />
                    </Box>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Monthly Industry Hiring Trend
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {industries.map((ind, i) => (
                    <Line key={ind} type="monotone" dataKey={ind}
                      stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={false} />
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

export default IndustryAnalyticsPage;
