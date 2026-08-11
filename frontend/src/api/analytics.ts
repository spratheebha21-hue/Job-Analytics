import apiClient from './client';
import {
  DashboardSummary,
  SalaryData,
  IndustryData,
  LocationData,
  ExperienceData,
  SkillGapData,
  ForecastData,
  AITrendsData,
} from '../types';

export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  const response = await apiClient.get<DashboardSummary>('/analytics/dashboard-summary');
  return response.data;
};

export const getTrendingSkills = async () => {
  const response = await apiClient.get('/analytics/trending-skills');
  return response.data;
};

export const getSalaryAnalysis = async (): Promise<SalaryData> => {
  const response = await apiClient.get<SalaryData>('/analytics/salary-analysis');
  return response.data;
};

export const getIndustryAnalysis = async (): Promise<IndustryData> => {
  const response = await apiClient.get<IndustryData>('/analytics/industry-analysis');
  return response.data;
};

export const getLocationAnalysis = async (): Promise<LocationData> => {
  const response = await apiClient.get<LocationData>('/analytics/location-analysis');
  return response.data;
};

export const getExperienceAnalysis = async (): Promise<ExperienceData> => {
  const response = await apiClient.get<ExperienceData>('/analytics/experience-analysis');
  return response.data;
};

export const getSkillGap = async (): Promise<SkillGapData> => {
  const response = await apiClient.get<SkillGapData>('/analytics/skill-gap');
  return response.data;
};

export const getAITrends = async (): Promise<AITrendsData> => {
  const response = await apiClient.get<AITrendsData>('/analytics/ai-trends');
  return response.data;
};

export const getForecast = async (): Promise<ForecastData[]> => {
  const response = await apiClient.get<ForecastData[]>('/analytics/forecast');
  return response.data;
};

export const runAnalytics = async () => {
  const response = await apiClient.post('/analytics/run-analytics');
  return response.data;
};

export const runForecast = async () => {
  const response = await apiClient.post('/analytics/run-forecast');
  return response.data;
};
