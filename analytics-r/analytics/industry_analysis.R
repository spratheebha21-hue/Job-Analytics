# Module 4: Industry Analysis
library(dplyr)

source("config.R")

get_industry_analysis <- function() {
  jobs <- get_jobs_data()
  
  total_jobs <- nrow(jobs)
  
  # Top hiring industries
  industry_demand <- jobs %>%
    count(industry, name = "job_count") %>%
    mutate(percentage = round((job_count / total_jobs) * 100, 1)) %>%
    arrange(desc(job_count))
  
  # Industry by experience
  industry_experience <- jobs %>%
    count(industry, experience_level) %>%
    arrange(industry, desc(n))
  
  # Industry growth (by posting month)
  industry_monthly <- jobs %>%
    mutate(month = format(as.Date(posting_date), "%Y-%m")) %>%
    count(month, industry) %>%
    arrange(month)
  
  result <- list(
    industries = as.data.frame(industry_demand),
    by_experience = as.data.frame(industry_experience),
    monthly_trend = as.data.frame(industry_monthly)
  )
  
  return(result)
}
