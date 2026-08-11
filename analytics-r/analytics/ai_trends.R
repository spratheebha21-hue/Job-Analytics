# Module 6: AI Hiring Trends Analysis
library(dplyr)
library(tidyr)
library(stringr)

source("config.R")

get_ai_trends <- function() {
  jobs <- get_jobs_data()
  
  # Define AI-related skills
  ai_skills <- c(
    "AI Engineering", "Machine Learning", "Data Science",
    "Generative AI", "LLM", "Deep Learning", "NLP",
    "Computer Vision", "TensorFlow", "PyTorch",
    "Prompt Engineering", "RAG", "Fine-tuning"
  )
  
  # Filter jobs with AI skills
  ai_jobs <- jobs %>%
    mutate(skill = str_split(skills, ",\\s*")) %>%
    unnest(skill) %>%
    mutate(skill = str_trim(skill)) %>%
    filter(skill %in% ai_skills)
  
  # AI skill demand count
  ai_demand <- ai_jobs %>%
    count(skill, name = "demand_count") %>%
    arrange(desc(demand_count))
  
  # Monthly AI hiring trend
  ai_monthly <- ai_jobs %>%
    mutate(month = format(as.Date(posting_date), "%Y-%m")) %>%
    count(month, skill) %>%
    arrange(month)
  
  # AI jobs by location
  ai_by_location <- ai_jobs %>%
    count(location, name = "ai_job_count") %>%
    arrange(desc(ai_job_count))
  
  # AI jobs by experience

  ai_by_experience <- ai_jobs %>%
    count(experience_level, name = "ai_job_count") %>%
    arrange(desc(ai_job_count))
  
  # Overall AI adoption rate
  total_jobs <- nrow(jobs)
  ai_unique_jobs <- ai_jobs %>%
    distinct(id) %>%
    nrow()
  
  ai_adoption_rate <- round((ai_unique_jobs / total_jobs) * 100, 1)
  
  result <- list(
    ai_skills_demand = as.data.frame(ai_demand),
    monthly_trend = as.data.frame(ai_monthly),
    by_location = as.data.frame(ai_by_location),
    by_experience = as.data.frame(ai_by_experience),
    ai_adoption_rate = ai_adoption_rate,
    total_ai_jobs = ai_unique_jobs
  )
  
  return(result)
}
