# Module 3: Location Analysis
library(dplyr)
library(tidyr)
library(stringr)

source("config.R")

get_location_analysis <- function() {
  jobs <- get_jobs_data()
  
  total_jobs <- nrow(jobs)
  
  # Top hiring cities
  location_demand <- jobs %>%
    count(location, name = "job_count") %>%
    mutate(percentage = round((job_count / total_jobs) * 100, 1)) %>%
    arrange(desc(job_count))
  
  # Skills by location
  skills_by_location <- jobs %>%
    mutate(skill = str_split(skills, ",\\s*")) %>%
    unnest(skill) %>%
    mutate(skill = str_trim(skill)) %>%
    filter(skill != "") %>%
    count(location, skill) %>%
    group_by(location) %>%
    slice_max(n, n = 5) %>%
    ungroup() %>%
    arrange(location, desc(n))
  
  # Monthly hiring by location
  location_monthly <- jobs %>%
    mutate(month = format(as.Date(posting_date), "%Y-%m")) %>%
    count(month, location) %>%
    arrange(month)
  
  result <- list(
    locations = as.data.frame(location_demand),
    skills_by_location = as.data.frame(skills_by_location),
    monthly_trend = as.data.frame(location_monthly)
  )
  
  return(result)
}
