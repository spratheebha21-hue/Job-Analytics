# Job Market Analytics Platform - R Plumber API
# Main entry point

library(plumber)

# Source all API files
pr <- plumber$new()

# Load API routes
pr$handle("GET", "/trending-skills", function(req, res) {
  source("analytics/trending_skills.R", local = TRUE)
  get_trending_skills()
})

pr$handle("GET", "/salary-analysis", function(req, res) {
  source("analytics/salary_analysis.R", local = TRUE)
  get_salary_analysis()
})

pr$handle("GET", "/industry-analysis", function(req, res) {
  source("analytics/industry_analysis.R", local = TRUE)
  get_industry_analysis()
})

pr$handle("GET", "/location-analysis", function(req, res) {
  source("analytics/location_analysis.R", local = TRUE)
  get_location_analysis()
})

pr$handle("GET", "/experience-analysis", function(req, res) {
  source("analytics/experience_analysis.R", local = TRUE)
  get_experience_analysis()
})

pr$handle("GET", "/skill-gap-analysis", function(req, res) {
  source("analytics/skill_gap.R", local = TRUE)
  get_skill_gap_analysis()
})

pr$handle("GET", "/ai-trends", function(req, res) {
  source("analytics/ai_trends.R", local = TRUE)
  get_ai_trends()
})

pr$handle("GET", "/forecast", function(req, res) {
  source("analytics/forecasting.R", local = TRUE)
  get_forecast()
})

pr$handle("GET", "/health", function(req, res) {
  list(status = "healthy", service = "R Analytics API")
})

# Run the API
pr$run(host = "0.0.0.0", port = 8787)
