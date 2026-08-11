# Install required R packages
install.packages(c(
  "plumber",
  "DBI",
  "RPostgres",
  "dplyr",
  "tidyr",
  "stringr",
  "ggplot2",
  "forecast",
  "jsonlite",
  "tidyverse"
), repos = "https://cran.r-project.org")

# Note: prophet requires additional setup
# install.packages("prophet")

cat("All packages installed successfully!\n")
