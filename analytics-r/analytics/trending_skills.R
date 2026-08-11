# Module 1: Trending Skills Analysis
library(dplyr)
library(tidyr)
library(stringr)

source("config.R")

get_trending_skills <- function() {
  jobs <- get_jobs_data()
  
  # Split skills and count occurrences
  skills_list <- jobs %>%
    mutate(skill = str_split(skills, ",\\s*")) %>%
    unnest(skill) %>%
    mutate(skill = str_trim(skill)) %>%
    filter(skill != "") %>%
    count(skill, name = "count") %>%
    arrange(desc(count)) %>%
    head(10)
  
  # Calculate percentage
  total_jobs <- nrow(jobs)
  skills_list <- skills_list %>%
    mutate(percentage = round((count / total_jobs) * 100, 1))
  
  # Monthly trend for top skills
  top_skills <- skills_list$skill[1:5]
  
  monthly_trend <- jobs %>%
    mutate(
      month = format(as.Date(posting_date), "%Y-%m"),
      skill = str_split(skills, ",\\s*")
    ) %>%
    unnest(skill) %>%
    mutate(skill = str_trim(skill)) %>%
    filter(skill %in% top_skills) %>%
    count(month, skill) %>%
    arrange(month)
  
  result <- list(
    skills = as.data.frame(skills_list),
    monthly_trend = as.data.frame(monthly_trend)
  )
  
  return(result)
}
