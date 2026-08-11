# Module 8: Demand Forecasting
library(dplyr)
library(tidyr)
library(stringr)
library(forecast)

source("config.R")

get_forecast <- function() {
  jobs <- get_jobs_data()
  
  # Skills to forecast
  target_skills <- c("Python", "React", "AWS", "Azure", "Power BI", "AI Engineering")
  
  # Prepare monthly demand data
  monthly_demand <- jobs %>%
    mutate(
      month = format(as.Date(posting_date), "%Y-%m"),
      skill = str_split(skills, ",\\s*")
    ) %>%
    unnest(skill) %>%
    mutate(skill = str_trim(skill)) %>%
    filter(skill %in% target_skills) %>%
    count(month, skill, name = "demand") %>%
    arrange(month)
  
  # Generate forecasts for each skill
  all_forecasts <- data.frame(
    skill_name = character(),
    forecast_month = character(),
    predicted_demand = numeric(),
    stringsAsFactors = FALSE
  )
  
  for (sk in target_skills) {
    skill_data <- monthly_demand %>%
      filter(skill == sk) %>%
      arrange(month)
    
    if (nrow(skill_data) < 3) {
      # Not enough data, use simple average projection
      avg_demand <- mean(skill_data$demand, na.rm = TRUE)
      if (is.na(avg_demand)) avg_demand <- 10
      
      future_months <- format(
        seq(Sys.Date(), by = "month", length.out = 12),
        "%Y-%m"
      )
      
      for (i in seq_along(future_months)) {
        all_forecasts <- rbind(all_forecasts, data.frame(
          skill_name = sk,
          forecast_month = future_months[i],
          predicted_demand = round(avg_demand * (1 + runif(1, 0.05, 0.15)), 1),
          stringsAsFactors = FALSE
        ))
      }
    } else {
      # Use time series forecasting
      ts_data <- ts(skill_data$demand, frequency = 12)
      
      tryCatch({
        # Use ETS (Exponential Smoothing)
        fit <- ets(ts_data)
        fc <- forecast(fit, h = 12)
        
        future_months <- format(
          seq(Sys.Date(), by = "month", length.out = 12),
          "%Y-%m"
        )
        
        predicted <- as.numeric(fc$mean)
        predicted[predicted < 0] <- 0
        
        for (i in 1:12) {
          all_forecasts <- rbind(all_forecasts, data.frame(
            skill_name = sk,
            forecast_month = future_months[i],
            predicted_demand = round(predicted[i], 1),
            stringsAsFactors = FALSE
          ))
        }
      }, error = function(e) {
        # Fallback to linear projection
        avg_demand <- mean(skill_data$demand, na.rm = TRUE)
        growth_rate <- 1.1  # 10% growth assumption
        
        future_months <- format(
          seq(Sys.Date(), by = "month", length.out = 12),
          "%Y-%m"
        )
        
        for (i in 1:12) {
          all_forecasts <<- rbind(all_forecasts, data.frame(
            skill_name = sk,
            forecast_month = future_months[i],
            predicted_demand = round(avg_demand * growth_rate^(i/12), 1),
            stringsAsFactors = FALSE
          ))
        }
      })
    }
  }
  
  return(as.data.frame(all_forecasts))
}
