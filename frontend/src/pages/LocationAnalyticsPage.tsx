import React, { useEffect, useState } from 'react';
import { Box, Typography, Card, CardContent, Grid } from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, Cell,
} from 'recharts';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getLocationAnalysis } from '../api/analytics';
import { LocationData } from '../types';
import { COLORS } from '../utils/format';

const LOCATION_COLORS: Record<string, string> = {
  Chennai: '#f9a825',    // yellow
  Bangalore: '#d32f2f',  // red
  Hyderabad: '#f57c00',  // orange
  Delhi: '#1976d2',
  Mumbai: '#388e3c',
  Pune: '#0097a7',
};

const getLocationColor = (location: string, index: number): string => {
  return LOCATION_COLORS[location] || COLORS[index % COLORS.length];
};

const LocationAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<LocationData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await getLocationAnalysis();
        setData(result);
      } catch (err) {
        console.error('Failed to load location analysis:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner message="Loading location analytics..." />;
  if (!data) return <Typography>No data available. Run analytics first.</Typography>;

  // Monthly trend data
  const locations = [...new Set(data.monthly_trend?.map((d) => d.location) || [])];
  const months = [...new Set(data.monthly_trend?.map((d) => d.month) || [])].sort();
  const trendData = months.map((month) => {
    const entry: Record<string, string | number> = { month };
    locations.forEach((loc) => {
      const found = data.monthly_trend?.find((d) => d.month === month && d.location === loc);
      entry[loc] = found?.n || 0;
    });
    return entry;
  });

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Location Analytics
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Top Hiring Cities
              </Typography>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={data.locations} layout="vertical" margin={{ left: 10, right: 30, top: 5, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="location" width={100} tick={{ textAnchor: 'start', dx: -95 }} />
                  <Tooltip />
                  <Bar dataKey="job_count" radius={[0, 4, 4, 0]}>
                    {data.locations.map((loc, i) => (
                      <Cell key={i} fill={getLocationColor(loc.location, i)} />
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
                Location Demand %
              </Typography>
              <Box sx={{ p: 2 }}>
                {data.locations.map((loc, i) => (
                  <Box key={loc.location} sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2" fontWeight={600}>{loc.location}</Typography>
                      <Typography variant="body2">{loc.percentage}%</Typography>
                    </Box>
                    <Box sx={{ height: 10, bgcolor: '#e0e0e0', borderRadius: 5, overflow: 'hidden' }}>
                      <Box sx={{
                        height: '100%', width: `${loc.percentage}%`,
                        bgcolor: getLocationColor(loc.location, i), borderRadius: 5,
                        transition: 'width 0.5s ease',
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
                Monthly Hiring Growth by City
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {locations.map((loc, i) => (
                    <Line key={loc} type="monotone" dataKey={loc}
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

export default LocationAnalyticsPage;
