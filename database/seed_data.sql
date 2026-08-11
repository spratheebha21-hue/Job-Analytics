-- Seed data generator for Job Market Analytics Platform
-- This generates 1000+ sample job records

-- Function to generate sample jobs
DO $$
DECLARE
    titles TEXT[] := ARRAY[
        'Software Engineer', 'Data Scientist', 'Full Stack Developer', 
        'Backend Developer', 'Frontend Developer', 'DevOps Engineer',
        'Machine Learning Engineer', 'AI Engineer', 'Cloud Architect',
        'Data Analyst', 'Product Manager', 'QA Engineer',
        'Mobile Developer', 'System Administrator', 'Database Administrator',
        'Business Analyst', 'Scrum Master', 'Tech Lead',
        'Solutions Architect', 'Security Engineer', 'Platform Engineer',
        'Site Reliability Engineer', 'Data Engineer', 'ML Ops Engineer',
        'LLM Engineer', 'Generative AI Specialist', 'Power BI Developer',
        'React Developer', 'Python Developer', 'Java Developer'
    ];
    companies TEXT[] := ARRAY[
        'TCS', 'Infosys', 'Wipro', 'HCL Technologies', 'Tech Mahindra',
        'Cognizant', 'Accenture', 'Capgemini', 'IBM India', 'Oracle India',
        'Google India', 'Microsoft India', 'Amazon India', 'Flipkart', 'Paytm',
        'Zoho', 'Freshworks', 'Swiggy', 'Zomato', 'PhonePe',
        'Razorpay', 'CRED', 'Myntra', 'Ola', 'Byju''s',
        'Deloitte', 'EY', 'KPMG', 'PwC', 'McKinsey'
    ];
    locations TEXT[] := ARRAY['Chennai', 'Bangalore', 'Hyderabad', 'Pune', 'Delhi', 'Mumbai'];
    skills_pool TEXT[] := ARRAY[
        'Python', 'React', 'Java', 'Spring Boot', 'SQL', 'Power BI',
        'AWS', 'Azure', 'Machine Learning', 'AI Engineering', 'Data Science',
        'JavaScript', 'TypeScript', 'Node.js', 'Docker', 'Kubernetes',
        'Terraform', 'MongoDB', 'PostgreSQL', 'Redis', 'Kafka',
        'TensorFlow', 'PyTorch', 'NLP', 'Computer Vision', 'Deep Learning',
        'Tableau', 'Excel', 'R Programming', 'Spark', 'Hadoop',
        'Git', 'CI/CD', 'Agile', 'REST API', 'GraphQL',
        'Generative AI', 'LLM', 'Prompt Engineering', 'RAG', 'Fine-tuning'
    ];
    industries TEXT[] := ARRAY['IT', 'Healthcare', 'Retail', 'Insurance', 'Banking', 'Manufacturing'];
    experience_levels TEXT[] := ARRAY['Fresher', 'Junior', 'Mid', 'Senior'];
    sources TEXT[] := ARRAY['LinkedIn', 'Naukri', 'Indeed', 'Company Website', 'Referral', 'Monster'];
    
    i INTEGER;
    job_title TEXT;
    job_company TEXT;
    job_location TEXT;
    job_industry TEXT;
    job_exp TEXT;
    job_salary_min NUMERIC;
    job_salary_max NUMERIC;
    job_skills TEXT;
    job_date DATE;
    job_source TEXT;
    skill_count INTEGER;
    selected_skills TEXT[];
    j INTEGER;
BEGIN
    FOR i IN 1..1000 LOOP
        job_title := titles[1 + floor(random() * array_length(titles, 1))::int];
        job_company := companies[1 + floor(random() * array_length(companies, 1))::int];
        job_location := locations[1 + floor(random() * array_length(locations, 1))::int];
        job_industry := industries[1 + floor(random() * array_length(industries, 1))::int];
        job_exp := experience_levels[1 + floor(random() * array_length(experience_levels, 1))::int];
        job_source := sources[1 + floor(random() * array_length(sources, 1))::int];
        
        -- Salary based on experience
        CASE job_exp
            WHEN 'Fresher' THEN
                job_salary_min := 300000 + floor(random() * 200000);
                job_salary_max := job_salary_min + 100000 + floor(random() * 200000);
            WHEN 'Junior' THEN
                job_salary_min := 500000 + floor(random() * 400000);
                job_salary_max := job_salary_min + 200000 + floor(random() * 300000);
            WHEN 'Mid' THEN
                job_salary_min := 1000000 + floor(random() * 500000);
                job_salary_max := job_salary_min + 300000 + floor(random() * 500000);
            WHEN 'Senior' THEN
                job_salary_min := 1800000 + floor(random() * 1200000);
                job_salary_max := job_salary_min + 500000 + floor(random() * 1000000);
        END CASE;
        
        -- Random skills (3-6 skills per job)
        skill_count := 3 + floor(random() * 4)::int;
        selected_skills := ARRAY[]::TEXT[];
        FOR j IN 1..skill_count LOOP
            selected_skills := array_append(selected_skills, skills_pool[1 + floor(random() * array_length(skills_pool, 1))::int]);
        END LOOP;
        job_skills := array_to_string(selected_skills, ', ');
        
        -- Random date in last 12 months
        job_date := CURRENT_DATE - (floor(random() * 365))::int;
        
        INSERT INTO jobs (title, company, location, industry, experience_level, salary_min, salary_max, skills, posting_date, source)
        VALUES (job_title, job_company, job_location, job_industry, job_exp, job_salary_min, job_salary_max, job_skills, job_date, job_source);
    END LOOP;
END $$;
