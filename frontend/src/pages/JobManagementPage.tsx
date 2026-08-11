import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Button, TextField, Grid,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  Select, MenuItem, FormControl, InputLabel, Pagination, Chip,
  Alert, SelectChangeEvent, Tooltip,
} from '@mui/material';
import {
  Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { getJobs, createJob, updateJob, deleteJob, getJobFilters } from '../api/jobs';
import { Job, JobCreate, JobFilters, JobListResponse } from '../types';
import { formatCurrency } from '../utils/format';
import LoadingSpinner from '../components/common/LoadingSpinner';

const emptyJob: JobCreate = {
  title: '', company: '', location: '', industry: '',
  experience_level: '', salary_min: null, salary_max: null,
  skills: '', posting_date: new Date().toISOString().split('T')[0], source: '',
};

const JobManagementPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<JobFilters | null>(null);
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [industryFilter, setIndustryFilter] = useState('');
  const [expFilter, setExpFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [deletingJob, setDeletingJob] = useState<Job | null>(null);
  const [formData, setFormData] = useState<JobCreate>(emptyJob);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadFilters();
  }, []);

  useEffect(() => {
    loadJobs();
  }, [page, locationFilter, industryFilter, expFilter]);

  const loadFilters = async () => {
    try {
      const f = await getJobFilters();
      setFilters(f);
    } catch (err) {
      console.error('Failed to load filters:', err);
    }
  };

  const loadJobs = async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number | undefined> = {
        page,
        page_size: 15,
        location: locationFilter || undefined,
        industry: industryFilter || undefined,
        experience_level: expFilter || undefined,
        search: search || undefined,
      };
      const data: JobListResponse = await getJobs(params);
      setJobs(data.jobs);
      setTotal(data.total);
      setTotalPages(data.total_pages);
    } catch (err) {
      console.error('Failed to load jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPage(1);
    loadJobs();
  };

  const handleOpenCreate = () => {
    setEditingJob(null);
    setFormData(emptyJob);
    setDialogOpen(true);
  };

  const handleOpenEdit = (job: Job) => {
    setEditingJob(job);
    setFormData({
      title: job.title,
      company: job.company,
      location: job.location,
      industry: job.industry,
      experience_level: job.experience_level,
      salary_min: job.salary_min,
      salary_max: job.salary_max,
      skills: job.skills,
      posting_date: job.posting_date,
      source: job.source || '',
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingJob) {
        await updateJob(editingJob.id, formData);
        setMessage('Job updated successfully');
      } else {
        await createJob(formData);
        setMessage('Job created successfully');
      }
      setDialogOpen(false);
      loadJobs();
    } catch {
      setMessage('Failed to save job');
    }
  };

  const handleDelete = async () => {
    if (!deletingJob) return;
    try {
      await deleteJob(deletingJob.id);
      setMessage('Job deleted successfully');
      setDeleteDialogOpen(false);
      loadJobs();
    } catch {
      setMessage('Failed to delete job');
    }
  };

  const handleFormChange = (field: keyof JobCreate, value: string | number | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>Job Management</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}
          sx={{ bgcolor: '#1a237e', '&:hover': { bgcolor: '#283593' } }}>
          Add Job
        </Button>
      </Box>

      {message && (
        <Alert severity="success" onClose={() => setMessage('')} sx={{ mb: 2 }}>
          {message}
        </Alert>
      )}

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField fullWidth size="small" placeholder="Search jobs..."
                value={search} onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} /> }}
              />
            </Grid>
            <Grid item xs={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Location</InputLabel>
                <Select value={locationFilter} label="Location"
                  onChange={(e: SelectChangeEvent) => setLocationFilter(e.target.value)}>
                  <MenuItem value="">All</MenuItem>
                  {filters?.locations.map((l) => <MenuItem key={l} value={l}>{l}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Industry</InputLabel>
                <Select value={industryFilter} label="Industry"
                  onChange={(e: SelectChangeEvent) => setIndustryFilter(e.target.value)}>
                  <MenuItem value="">All</MenuItem>
                  {filters?.industries.map((i) => <MenuItem key={i} value={i}>{i}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} md={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Experience</InputLabel>
                <Select value={expFilter} label="Experience"
                  onChange={(e: SelectChangeEvent) => setExpFilter(e.target.value)}>
                  <MenuItem value="">All</MenuItem>
                  {filters?.experience_levels.map((e) => <MenuItem key={e} value={e}>{e}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} md={2}>
              <Button variant="outlined" onClick={handleSearch} fullWidth>Search</Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Jobs Table */}
      {loading ? <LoadingSpinner /> : (
        <>
          <TableContainer component={Paper} sx={{ mb: 2 }}>
            <Table size="small">
              <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                <TableRow>
                  <TableCell><strong>Title</strong></TableCell>
                  <TableCell><strong>Company</strong></TableCell>
                  <TableCell><strong>Location</strong></TableCell>
                  <TableCell><strong>Industry</strong></TableCell>
                  <TableCell><strong>Experience</strong></TableCell>
                  <TableCell><strong>Salary</strong></TableCell>
                  <TableCell><strong>Skills</strong></TableCell>
                  <TableCell><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {jobs.map((job) => (
                  <TableRow key={job.id} hover>
                    <TableCell>{job.title}</TableCell>
                    <TableCell>{job.company}</TableCell>
                    <TableCell>{job.location}</TableCell>
                    <TableCell>{job.industry}</TableCell>
                    <TableCell>
                      <Chip label={job.experience_level} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>
                      {job.salary_min && job.salary_max
                        ? `${formatCurrency(job.salary_min)} - ${formatCurrency(job.salary_max)}`
                        : '-'}
                    </TableCell>
                    <TableCell sx={{ maxWidth: 200 }}>
                      <Tooltip title={job.skills} arrow placement="top">
                        <Typography
                          variant="caption"
                          sx={{
                            display: 'block',
                            maxWidth: 180,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            cursor: 'pointer',
                          }}
                        >
                          {job.skills}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <IconButton size="small" onClick={() => handleOpenEdit(job)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" color="error"
                        onClick={() => { setDeletingJob(job); setDeleteDialogOpen(true); }}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Showing {jobs.length} of {total} jobs
            </Typography>
            <Pagination count={totalPages} page={page} onChange={(_, p) => setPage(p)} color="primary" />
          </Box>
        </>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editingJob ? 'Edit Job' : 'Add New Job'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Job Title" value={formData.title}
                onChange={(e) => handleFormChange('title', e.target.value)} required />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Company" value={formData.company}
                onChange={(e) => handleFormChange('company', e.target.value)} required />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Location</InputLabel>
                <Select value={formData.location} label="Location"
                  onChange={(e: SelectChangeEvent) => handleFormChange('location', e.target.value)}>
                  {['Chennai', 'Bangalore', 'Hyderabad', 'Pune', 'Delhi', 'Mumbai'].map((l) => (
                    <MenuItem key={l} value={l}>{l}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Industry</InputLabel>
                <Select value={formData.industry} label="Industry"
                  onChange={(e: SelectChangeEvent) => handleFormChange('industry', e.target.value)}>
                  {['IT', 'Healthcare', 'Retail', 'Insurance', 'Banking', 'Manufacturing'].map((i) => (
                    <MenuItem key={i} value={i}>{i}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Experience Level</InputLabel>
                <Select value={formData.experience_level} label="Experience Level"
                  onChange={(e: SelectChangeEvent) => handleFormChange('experience_level', e.target.value)}>
                  {['Fresher', 'Junior', 'Mid', 'Senior'].map((e) => (
                    <MenuItem key={e} value={e}>{e}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Posting Date" type="date" value={formData.posting_date}
                onChange={(e) => handleFormChange('posting_date', e.target.value)}
                InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Minimum Salary" type="number" value={formData.salary_min || ''}
                onChange={(e) => handleFormChange('salary_min', e.target.value ? Number(e.target.value) : null)} />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Maximum Salary" type="number" value={formData.salary_max || ''}
                onChange={(e) => handleFormChange('salary_max', e.target.value ? Number(e.target.value) : null)} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Skills (comma separated)" value={formData.skills}
                onChange={(e) => handleFormChange('skills', e.target.value)}
                placeholder="Python, React, AWS, SQL" required />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Source" value={formData.source || ''}
                onChange={(e) => handleFormChange('source', e.target.value)}
                placeholder="LinkedIn, Naukri, etc." />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}
            sx={{ bgcolor: '#1a237e', '&:hover': { bgcolor: '#283593' } }}>
            {editingJob ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete "{deletingJob?.title}" at {deletingJob?.company}?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={handleDelete}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default JobManagementPage;
