import apiClient from './client';
import { Job, JobCreate, JobListResponse, JobFilters } from '../types';

export const getJobs = async (params: Record<string, string | number | undefined>): Promise<JobListResponse> => {
  const filteredParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
  );
  const response = await apiClient.get<JobListResponse>('/jobs', { params: filteredParams });
  return response.data;
};

export const getJob = async (id: number): Promise<Job> => {
  const response = await apiClient.get<Job>(`/jobs/${id}`);
  return response.data;
};

export const createJob = async (job: JobCreate): Promise<Job> => {
  const response = await apiClient.post<Job>('/jobs', job);
  return response.data;
};

export const updateJob = async (id: number, job: Partial<JobCreate>): Promise<Job> => {
  const response = await apiClient.put<Job>(`/jobs/${id}`, job);
  return response.data;
};

export const deleteJob = async (id: number): Promise<void> => {
  await apiClient.delete(`/jobs/${id}`);
};

export const getJobFilters = async (): Promise<JobFilters> => {
  const response = await apiClient.get<JobFilters>('/jobs/filters');
  return response.data;
};
