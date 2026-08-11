# Database Configuration for R Analytics
library(DBI)
library(RPostgres)

get_db_connection <- function() {
  con <- dbConnect(
    RPostgres::Postgres(),
    dbname = Sys.getenv("DB_NAME", "job_analytics"),
    host = Sys.getenv("DB_HOST", "localhost"),
    port = as.integer(Sys.getenv("DB_PORT", "5432")),
    user = Sys.getenv("DB_USER", "postgres"),
    password = Sys.getenv("DB_PASSWORD", "postgres")
  )
  return(con)
}

get_jobs_data <- function() {
  con <- get_db_connection()
  jobs <- dbGetQuery(con, "SELECT * FROM jobs")
  dbDisconnect(con)
  return(jobs)
}
