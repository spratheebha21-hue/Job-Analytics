import React, { useEffect, useState } from 'react';
import { Box, Typography, Card, CardContent, Grid, Button, Alert } from '@mui/material';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getForecast, runForecast } from '../api/analytics';
import { ForecastData } from '../types';
import { COLORS } from '../utils/format';
import { useAuth } from '../context/AuthContext';
import { PlayArrow as RunIcon } from '@mui/icons-material';

const ForecastingPage: React.FC = () => {
  const [data, setData] = useState<ForecastData[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState('');
  const { hasRole } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await getForecast();
      setData(result);
    } catch (err) {
      console.error('Failed to load forecast:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRunForecast = async () => {
    setRunning(true);
    setMessage('');
    try {
      await runForecast();
      setMessage('Forecasting completed successfully!');
      await loadData();
    } catch {
      setMessage('Failed to run forecast. Make sure R API is running.');
    } finally {
      setRunning(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading forecast data..." />;

  // Transform data for multi-line chart
  const skills = [...new Set(data.map((d) => d.skill_name))];
  const months = [...new Set(data.map((d) => d.forecast_month))].sort();
  
  const chartData = months.map((month) => {
    const entry: Record<string, string | number> = { month };
    skills.forEach((skill) => {
      const found = data.find((d) => d.forecast_month === month && d.skill_name === skill);
      entry[skill] = found?.predicted_demand || 0;
    });
    return entry;
  });

  // Group by time horizons
  const threeMonths = chartData.slice(0, 3);
  const sixMonths = chartData.slice(0, 6);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          Demand Forecasting
        </Typography>
        {hasRole(['admin']) && (
          <Button variant="contained" startIcon={<RunIcon />} onClick={handleRunForecast}
            disabled={running}
            sx={{ bgcolor: '#1a237e', '&:hover': { bgcolor: '#283593' } }}>
            {running ? 'Running...' : 'Run Forecast'}
          </Button>
        )}
      </Box>

      {message && (
        <Alert severity={message.includes('Failed') ? 'error' : 'success'} sx={{ mb: 3 }}>
          {message}
        </Alert>
      )}

      {data.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 5 }}>
            <Typography variant="h6" color="text.secondary">
              No forecast data available. Click "Run Forecast" to generate predictions.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {/* Full 12-month Forecast */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  12-Month Demand Forecast
                </Typography>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {skills.map((skill, i) => (
                      <Line key={skill} type="monotone" dataKey={skill}
                        stroke={COLORS[i % COLORS.length]} strokeWidth={2}
                        dot={{ r: 3 }} />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* 3-Month */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  3-Month Forecast
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={threeMonths}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {skills.map((skill, i) => (
                      <Line key={skill} type="monotone" dataKey={skill}
                        stroke={COLORS[i % COLORS.length]} strokeWidth={2} />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* 6-Month */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  6-Month Forecast
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={sixMonths}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {skills.map((skill, i) => (
                      <Line key={skill} type="monotone" dataKey={skill}
                        stroke={COLORS[i % COLORS.length]} strokeWidth={2} />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default ForecastingPage;
