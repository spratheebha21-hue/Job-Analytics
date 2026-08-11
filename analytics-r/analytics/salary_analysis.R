# Module 2: Salary Analysis
library(dplyr)
library(tidyr)
library(stringr)

source("config.R")

get_salary_analysis <- function() {
  jobs <- get_jobs_data()
  
  # Calculate average salary per job
  jobs <- jobs %>%
    mutate(avg_salary = (salary_min + salary_max) / 2)
  
  # Overall statistics
  overall <- list(
    average_salary = round(mean(jobs$avg_salary, na.rm = TRUE), 0),
    median_salary = round(median(jobs$avg_salary, na.rm = TRUE), 0),
    min_salary = round(min(jobs$salary_min, na.rm = TRUE), 0),
    max_salary = round(max(jobs$salary_max, na.rm = TRUE), 0)
  )
  
  # Highest paying skills
  salary_by_skill <- jobs %>%
    mutate(skill = str_split(skills, ",\\s*")) %>%
    unnest(skill) %>%
    mutate(skill = str_trim(skill)) %>%
    filter(skill != "") %>%
    group_by(skill) %>%
    summarise(
      avg_salary = round(mean(avg_salary, na.rm = TRUE), 0),
      job_count = n(),
      .groups = "drop"
    ) %>%
    arrange(desc(avg_salary)) %>%
    head(10)
  
  # Highest paying locations
  salary_by_location <- jobs %>%
    group_by(location) %>%
    summarise(
      avg_salary = round(mean(avg_salary, na.rm = TRUE), 0),
      job_count = n(),
      .groups = "drop"
    ) %>%
    arrange(desc(avg_salary))
  
  # Highest paying industries
  salary_by_industry <- jobs %>%
    group_by(industry) %>%
    summarise(
      avg_salary = round(mean(avg_salary, na.rm = TRUE), 0),
      job_count = n(),
      .groups = "drop"
    ) %>%
    arrange(desc(avg_salary))
  
  # Salary by experience
  salary_by_experience <- jobs %>%
    group_by(experience_level) %>%
    summarise(
      avg_salary = round(mean(avg_salary, na.rm = TRUE), 0),
      median_salary = round(median(avg_salary, na.rm = TRUE), 0),
      job_count = n(),
      .groups = "drop"
    ) %>%
    arrange(desc(avg_salary))
  
  result <- list(
    overall = overall,
    by_skill = as.data.frame(salary_by_skill),
    by_location = as.data.frame(salary_by_location),
    by_industry = as.data.frame(salary_by_industry),
    by_experience = as.data.frame(salary_by_experience)
  )
  
  return(result)
}
