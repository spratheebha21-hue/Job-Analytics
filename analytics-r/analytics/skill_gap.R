# Module 7: Skill Gap Analysis
library(dplyr)
library(tidyr)
library(stringr)

source("config.R")

get_skill_gap_analysis <- function() {
  jobs <- get_jobs_data()
  
  # Count all skill demands
  skill_demand <- jobs %>%
    mutate(skill = str_split(skills, ",\\s*")) %>%
    unnest(skill) %>%
    mutate(skill = str_trim(skill)) %>%
    filter(skill != "") %>%
    count(skill, name = "demand_count") %>%
    arrange(desc(demand_count))
  
  total_mentions <- sum(skill_demand$demand_count)
  
  # Simulate availability (supply) based on inverse of demand rarity
  # High demand skills are assumed to have moderate supply
  # Niche skills have low supply
  skill_gap <- skill_demand %>%
    mutate(
      demand_pct = round((demand_count / total_mentions) * 100, 1),
      # Simulated supply score (inverse relationship - rarer skills have less supply)
      supply_score = case_when(
        demand_count > quantile(demand_count, 0.75) ~ round(runif(n(), 60, 80), 1),
        demand_count > quantile(demand_count, 0.5) ~ round(runif(n(), 40, 60), 1),
        demand_count > quantile(demand_count, 0.25) ~ round(runif(n(), 20, 40), 1),
        TRUE ~ round(runif(n(), 5, 20), 1)
      ),
      gap_percentage = round(demand_pct - supply_score, 1),
      gap_category = case_when(
        gap_percentage > 5 ~ "Critical Gap",
        gap_percentage > 2 ~ "Moderate Gap",
        gap_percentage > 0 ~ "Slight Gap",
        TRUE ~ "Surplus"
      )
    ) %>%
    arrange(desc(gap_percentage)) %>%
    head(20)
  
  # High demand low supply
  critical_gaps <- skill_gap %>%
    filter(gap_category == "Critical Gap") %>%
    select(skill, demand_pct, supply_score, gap_percentage)
  
  result <- list(
    skill_gaps = as.data.frame(skill_gap),
    critical_gaps = as.data.frame(critical_gaps),
    total_skills_tracked = nrow(skill_demand)
  )
  
  return(result)
}
