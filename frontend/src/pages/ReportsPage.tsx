import React, { useState } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, Button, FormControl,
  InputLabel, Select, MenuItem, SelectChangeEvent, Alert,
} from '@mui/material';
import { Download as DownloadIcon, Assessment as ReportIcon } from '@mui/icons-material';
import {
  getTrendingSkills, getSalaryAnalysis, getIndustryAnalysis,
  getLocationAnalysis, getExperienceAnalysis, getSkillGap, getForecast,
} from '../api/analytics';

const reportTypes = [
  { value: 'trending_skills', label: 'Trending Skills Report' },
  { value: 'salary_analysis', label: 'Salary Analysis Report' },
  { value: 'industry_analysis', label: 'Industry Analysis Report' },
  { value: 'location_analysis', label: 'Location Analysis Report' },
  { value: 'experience_analysis', label: 'Experience Analysis Report' },
  { value: 'skill_gap', label: 'Skill Gap Report' },
  { value: 'forecast', label: 'Forecast Report' },
];

const ReportsPage: React.FC = () => {
  const [selectedReport, setSelectedReport] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [reportData, setReportData] = useState<unknown>(null);

  const handleGenerate = async () => {
    if (!selectedReport) return;
    setLoading(true);
    setMessage('');
    try {
      let data;
      switch (selectedReport) {
        case 'trending_skills': data = await getTrendingSkills(); break;
        case 'salary_analysis': data = await getSalaryAnalysis(); break;
        case 'industry_analysis': data = await getIndustryAnalysis(); break;
        case 'location_analysis': data = await getLocationAnalysis(); break;
        case 'experience_analysis': data = await getExperienceAnalysis(); break;
        case 'skill_gap': data = await getSkillGap(); break;
        case 'forecast': data = await getForecast(); break;
      }
      setReportData(data);
      setMessage('Report generated successfully!');
    } catch {
      setMessage('Failed to generate report.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!reportData) return;
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedReport}_report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Reports
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Generate Report
              </Typography>
              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel>Report Type</InputLabel>
                <Select value={selectedReport} label="Report Type"
                  onChange={(e: SelectChangeEvent) => setSelectedReport(e.target.value)}>
                  {reportTypes.map((r) => (
                    <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button variant="contained" startIcon={<ReportIcon />}
                  onClick={handleGenerate} disabled={!selectedReport || loading}
                  sx={{ bgcolor: '#1a237e', '&:hover': { bgcolor: '#283593' } }}>
                  {loading ? 'Generating...' : 'Generate'}
                </Button>
                <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleDownload}
                  disabled={!reportData}>
                  Download JSON
                </Button>
              </Box>
              {message && (
                <Alert severity={message.includes('Failed') ? 'error' as const : 'success' as const} sx={{ mt: 2 }}>
                  {message}
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Available Reports
              </Typography>
              {reportTypes.map((r) => (
                <Box key={r.value} sx={{
                  display: 'flex', alignItems: 'center', gap: 2,
                  py: 1.5, borderBottom: '1px solid #f0f0f0',
                }}>
                  <ReportIcon sx={{ color: '#1976d2' }} />
                  <Typography variant="body1">{r.label}</Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        {/* Report Preview */}
        <Grid item xs={12} style={{ display: reportData ? 'block' : 'none' }}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Report Preview
              </Typography>
              <Box
                component="div"
                sx={{
                  maxHeight: 400, overflow: 'auto', bgcolor: '#f5f5f5',
                  p: 2, borderRadius: 1,
                }}
              >
                <pre style={{ fontFamily: 'monospace', fontSize: '0.8rem', margin: 0 }}>
                  {JSON.stringify(reportData, null, 2)}
                </pre>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ReportsPage;
