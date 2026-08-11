# Module 5: Experience Analysis
library(dplyr)

source("config.R")

get_experience_analysis <- function() {
  jobs <- get_jobs_data()
  
  total_jobs <- nrow(jobs)
  
  # Experience level distribution
  experience_dist <- jobs %>%
    count(experience_level, name = "job_count") %>%
    mutate(percentage = round((job_count / total_jobs) * 100, 1)) %>%
    arrange(desc(job_count))
  
  # Average salary by experience
  salary_by_exp <- jobs %>%
    mutate(avg_salary = (salary_min + salary_max) / 2) %>%
    group_by(experience_level) %>%
    summarise(
      avg_salary = round(mean(avg_salary, na.rm = TRUE), 0),
      min_salary = round(min(salary_min, na.rm = TRUE), 0),
      max_salary = round(max(salary_max, na.rm = TRUE), 0),
      job_count = n(),
      .groups = "drop"
    )
  
  # Top skills by experience level
  skills_by_exp <- jobs %>%
    mutate(skill = strsplit(skills, ",\\s*")) %>%
    tidyr::unnest(skill) %>%
    mutate(skill = trimws(skill)) %>%
    filter(skill != "") %>%
    count(experience_level, skill) %>%
    group_by(experience_level) %>%
    slice_max(n, n = 5) %>%
    ungroup()
  
  # Monthly trend by experience
  monthly_exp <- jobs %>%
    mutate(month = format(as.Date(posting_date), "%Y-%m")) %>%
    count(month, experience_level) %>%
    arrange(month)
  
  result <- list(
    distribution = as.data.frame(experience_dist),
    salary = as.data.frame(salary_by_exp),
    top_skills = as.data.frame(skills_by_exp),
    monthly_trend = as.data.frame(monthly_exp)
  )
  
  return(result)
}
