-- Job Market Analytics Platform - Database Schema
-- PostgreSQL

-- Create database
-- CREATE DATABASE job_analytics;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'analyst')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Jobs table
CREATE TABLE IF NOT EXISTS jobs (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    company VARCHAR(255) NOT NULL,
    location VARCHAR(100) NOT NULL,
    industry VARCHAR(100) NOT NULL,
    experience_level VARCHAR(50) NOT NULL CHECK (experience_level IN ('Fresher', 'Junior', 'Mid', 'Senior')),
    salary_min NUMERIC(12, 2),
    salary_max NUMERIC(12, 2),
    skills TEXT NOT NULL,
    posting_date DATE NOT NULL,
    source VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Analytics Results table
CREATE TABLE IF NOT EXISTS analytics_results (
    id SERIAL PRIMARY KEY,
    metric_name VARCHAR(255) NOT NULL,
    metric_value JSONB NOT NULL,
    generated_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Forecast Results table
CREATE TABLE IF NOT EXISTS forecast_results (
    id SERIAL PRIMARY KEY,
    skill_name VARCHAR(100) NOT NULL,
    forecast_month VARCHAR(20) NOT NULL,
    predicted_demand NUMERIC(10, 2) NOT NULL,
    generated_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_jobs_location ON jobs(location);
CREATE INDEX idx_jobs_industry ON jobs(industry);
CREATE INDEX idx_jobs_experience ON jobs(experience_level);
CREATE INDEX idx_jobs_posting_date ON jobs(posting_date);
CREATE INDEX idx_analytics_metric ON analytics_results(metric_name);
CREATE INDEX idx_forecast_skill ON forecast_results(skill_name);

-- Insert default admin user (password: admin123)
INSERT INTO users (username, password, role) VALUES 
('admin', 'admin123', 'admin'),
('analyst', 'analyst123', 'analyst');
