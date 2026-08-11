export interface User {
  id: number;
  username: string;
  role: 'admin' | 'analyst';
  created_at?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  industry: string;
  experience_level: string;
  salary_min: number | null;
  salary_max: number | null;
  skills: string;
  posting_date: string;
  source: string | null;
  created_at?: string;
}

export interface JobCreate {
  title: string;
  company: string;
  location: string;
  industry: string;
  experience_level: string;
  salary_min: number | null;
  salary_max: number | null;
  skills: string;
  posting_date: string;
  source: string | null;
}

export interface JobListResponse {
  jobs: Job[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface DashboardSummary {
  total_jobs: number;
  total_companies: number;
  average_salary: number;
  most_demanded_skill: string;
  top_industry: string;
  top_location: string;
  forecasted_top_skill: string;
}

export interface TrendingSkill {
  skill: string;
  count: number;
  percentage: number;
}

export interface SalaryData {
  overall: {
    average_salary: number;
    median_salary: number;
    min_salary: number;
    max_salary: number;
  };
  by_skill: Array<{ skill: string; avg_salary: number; job_count: number }>;
  by_location: Array<{ location: string; avg_salary: number; job_count: number }>;
  by_industry: Array<{ industry: string; avg_salary: number; job_count: number }>;
  by_experience: Array<{ experience_level: string; avg_salary: number; median_salary: number; job_count: number }>;
}

export interface IndustryData {
  industries: Array<{ industry: string; job_count: number; percentage: number }>;
  by_experience: Array<{ industry: string; experience_level: string; n: number }>;
  monthly_trend: Array<{ month: string; industry: string; n: number }>;
}

export interface LocationData {
  locations: Array<{ location: string; job_count: number; percentage: number }>;
  skills_by_location: Array<{ location: string; skill: string; n: number }>;
  monthly_trend: Array<{ month: string; location: string; n: number }>;
}

export interface ExperienceData {
  distribution: Array<{ experience_level: string; job_count: number; percentage: number }>;
  salary: Array<{ experience_level: string; avg_salary: number; min_salary: number; max_salary: number; job_count: number }>;
  top_skills: Array<{ experience_level: string; skill: string; n: number }>;
  monthly_trend: Array<{ month: string; experience_level: string; n: number }>;
}

export interface SkillGapData {
  skill_gaps: Array<{
    skill: string;
    demand_count: number;
    demand_pct: number;
    supply_score: number;
    gap_percentage: number;
    gap_category: string;
  }>;
  critical_gaps: Array<{ skill: string; demand_pct: number; supply_score: number; gap_percentage: number }>;
  total_skills_tracked: number;
}

export interface ForecastData {
  skill_name: string;
  forecast_month: string;
  predicted_demand: number;
}

export interface AITrendsData {
  ai_skills_demand: Array<{ skill: string; demand_count: number }>;
  monthly_trend: Array<{ month: string; skill: string; n: number }>;
  by_location: Array<{ location: string; ai_job_count: number }>;
  by_experience: Array<{ experience_level: string; ai_job_count: number }>;
  ai_adoption_rate: number;
  total_ai_jobs: number;
}

export interface JobFilters {
  locations: string[];
  industries: string[];
  companies: string[];
  experience_levels: string[];
}
