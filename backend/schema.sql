-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Define custom enum type for user roles
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('ADMIN', 'STUDENT', 'FOUNDER');
    END IF;
END
$$;

-- Define custom enum type for startup stages
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'startup_stage') THEN
        CREATE TYPE startup_stage AS ENUM ('Idea', 'Pre-seed', 'Seed', 'Series A', 'Profitable');
    END IF;
END
$$;

-- Create core users table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(255) PRIMARY KEY, -- Firebase UID or Supabase UUID
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'STUDENT',
    avatar_url VARCHAR(1024),
    headline VARCHAR(512) DEFAULT '',
    program VARCHAR(255) DEFAULT '', -- Student program (CS, IT, etc.)
    year VARCHAR(50) DEFAULT '', -- Graduation/Current year (3rd Year, etc.)
    linkedin VARCHAR(255) DEFAULT '',
    github VARCHAR(255) DEFAULT '',
    resume_url VARCHAR(1024) DEFAULT '',
    skills TEXT[] DEFAULT '{}', -- Array of skills
    projects JSONB DEFAULT '[]', -- JSON array of projects
    startup_interests TEXT[] DEFAULT '{}',
    saved_startup_slugs TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create founder_profiles table for extended details if role = FOUNDER
CREATE TABLE IF NOT EXISTS founder_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    slug VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255) DEFAULT '', -- E.g., 'CEO & Co-founder'
    company VARCHAR(255) NOT NULL, -- Name of startup
    company_slug VARCHAR(255) NOT NULL,
    graduation_year INTEGER,
    industry VARCHAR(255) DEFAULT '',
    startup_stage startup_stage DEFAULT 'Idea',
    funding_stage startup_stage DEFAULT 'Idea',
    revenue_stage VARCHAR(1024) DEFAULT '',
    location VARCHAR(255) DEFAULT '',
    hiring BOOLEAN DEFAULT FALSE,
    mentorship BOOLEAN DEFAULT FALSE,
    bio TEXT DEFAULT '',
    journey TEXT[] DEFAULT '{}',
    achievements TEXT[] DEFAULT '{}',
    funding VARCHAR(255) DEFAULT '',
    revenue VARCHAR(255) DEFAULT '',
    website VARCHAR(512) DEFAULT '',
    tone VARCHAR(255) DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create startups table
CREATE TABLE IF NOT EXISTS startups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    college VARCHAR(255) DEFAULT 'CBIT',
    description TEXT DEFAULT '',
    short_description VARCHAR(512) DEFAULT '',
    industry VARCHAR(255) DEFAULT '',
    funding_stage startup_stage DEFAULT 'Idea',
    founded_year INTEGER,
    location VARCHAR(255) DEFAULT '',
    hiring BOOLEAN DEFAULT FALSE,
    website VARCHAR(512) DEFAULT '',
    tech_stack TEXT[] DEFAULT '{}',
    founder_slugs TEXT[] DEFAULT '{}',
    team_size INTEGER DEFAULT 1,
    active_users VARCHAR(255) DEFAULT '',
    annual_revenue VARCHAR(255) DEFAULT '',
    raised VARCHAR(255) DEFAULT '',
    highlights TEXT[] DEFAULT '{}',
    tone VARCHAR(255) DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create internships table
CREATE TABLE IF NOT EXISTS internships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    company VARCHAR(255) NOT NULL,
    company_slug VARCHAR(255) NOT NULL,
    founder_name VARCHAR(255) NOT NULL,
    founder_slug VARCHAR(255) NOT NULL,
    location VARCHAR(255) DEFAULT '',
    remote BOOLEAN DEFAULT FALSE,
    type VARCHAR(50) DEFAULT 'Internship', -- 'Internship' | 'Part-time'
    stipend VARCHAR(255) DEFAULT '',
    posted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    skills TEXT[] DEFAULT '{}',
    description TEXT DEFAULT '',
    apply_url VARCHAR(512) DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create events table
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    type VARCHAR(100) DEFAULT 'Founder Talk', -- 'Founder Talk' | 'Hackathon' | 'Workshop' | 'Networking' | 'Office Hours'
    start_at TIMESTAMP WITH TIME ZONE NOT NULL,
    end_at TIMESTAMP WITH TIME ZONE NOT NULL,
    venue VARCHAR(255) DEFAULT '',
    format VARCHAR(50) DEFAULT 'In person', -- 'In person' | 'Hybrid' | 'Remote'
    host VARCHAR(255) DEFAULT '',
    description TEXT DEFAULT '',
    seats INTEGER DEFAULT 50,
    registered INTEGER DEFAULT 0,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create news table
CREATE TABLE IF NOT EXISTS news (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    headline VARCHAR(512) NOT NULL,
    source VARCHAR(255) DEFAULT '',
    published_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    summary TEXT DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create office_hour_slots table
CREATE TABLE IF NOT EXISTS office_hour_slots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    founder_profile_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
    date TIMESTAMP WITH TIME ZONE NOT NULL,
    mode VARCHAR(50) DEFAULT 'Remote', -- 'In person' | 'Remote'
    topic VARCHAR(255) DEFAULT '',
    seats_left INTEGER DEFAULT 5,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create mentorship_requests table
CREATE TABLE IF NOT EXISTS mentorship_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
    founder_profile_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
    topic TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending', -- 'Pending' | 'Accepted' | 'Scheduled'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create applications table
CREATE TABLE IF NOT EXISTS applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
    internship_id UUID REFERENCES internships(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'Applied', -- 'Applied' | 'Interview' | 'Shortlisted'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create founder_posts table
CREATE TABLE IF NOT EXISTS founder_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    founder_profile_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    excerpt TEXT DEFAULT '',
    published_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create a function to automatically sync updated_at timestamps
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create office_hour_bookings table
CREATE TABLE IF NOT EXISTS office_hour_bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slot_id UUID REFERENCES office_hour_slots(id) ON DELETE CASCADE,
    user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
    booked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(slot_id, user_id)
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    detail TEXT DEFAULT '',
    type VARCHAR(100) DEFAULT '',
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create event_registrations table
CREATE TABLE IF NOT EXISTS event_registrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
    registered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(event_id, user_id)
);

-- Create verification_queue table
CREATE TABLE IF NOT EXISTS verification_queue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending',
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Apply updated_at triggers
DO $$
DECLARE
    t text;
BEGIN
    FOR t IN 
        SELECT table_name FROM information_schema.tables 
        WHERE table_schema = 'public' 
          AND table_name IN ('users', 'founder_profiles', 'startups', 'internships', 'events', 'news', 'office_hour_slots', 'mentorship_requests', 'applications', 'founder_posts', 'office_hour_bookings', 'notifications', 'event_registrations', 'verification_queue')
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS set_timestamp_%I ON %I;', t, t);
        EXECUTE format('CREATE TRIGGER set_timestamp_%I BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();', t, t);
    END LOOP;
END;

$$ LANGUAGE plpgsql;


-- =========================================================================
-- SEED MOCK DATA
-- =========================================================================

-- Seed Startups
INSERT INTO startups (slug, name, college, description, short_description, industry, funding_stage, founded_year, location, website, tech_stack, founder_slugs, team_size, active_users, annual_revenue, raised, highlights, tone) VALUES 
('cbit-edtech', 'CBIT EdTech', 'CBIT', 'A next-generation collaborative educational dashboard designed specifically for engineering colleges.', 'Next-gen collaborative dashboard for engineering students.', 'EdTech', 'Pre-seed', 2024, 'Hyderabad', 'https://cbit.ac.in', ARRAY['React', 'Node.js', 'PostgreSQL'], ARRAY['suresh-reddy'], 5, '1,200', '$10,000', 'Bootstrapped', ARRAY['Featured at CBIT E-Cell', 'Winner of college hackathon'], 'friendly')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO startups (slug, name, college, description, short_description, industry, funding_stage, founded_year, location, website, tech_stack, founder_slugs, team_size, active_users, annual_revenue, raised, highlights, tone) VALUES 
('hyderabad-robotics', 'Hyderabad Robotics', 'CBIT', 'Robotic warehouse optimization software using computer vision algorithms and IoT integration.', 'Warehouse sorting robot automation systems.', 'Robotics', 'Seed', 2023, 'Hyderabad', 'https://cbit.ac.in', ARRAY['Python', 'C++', 'ROS', 'PyTorch'], ARRAY['anil-kumar'], 8, '10 Enterprise', '$150,000', '$120,000 Raised', ARRAY['Patent filed in sorting arm technology', 'T-Hub Incubated Startup'], 'professional')
ON CONFLICT (slug) DO NOTHING;

-- Seed Internships
INSERT INTO internships (title, company, company_slug, founder_name, founder_slug, location, remote, type, stipend, skills, description, apply_url) VALUES
('Frontend React Intern', 'CBIT EdTech', 'cbit-edtech', 'Suresh Reddy', 'suresh-reddy', 'Hyderabad', true, 'Internship', '15,000 INR/mo', ARRAY['React', 'TailwindCSS', 'TypeScript'], 'Help build features for our collaborative college platform. Experience with NextJS is a plus.', 'http://localhost:3000/internships')
ON CONFLICT DO NOTHING;

INSERT INTO internships (title, company, company_slug, founder_name, founder_slug, location, remote, type, stipend, skills, description, apply_url) VALUES
('Computer Vision Engineer', 'Hyderabad Robotics', 'hyderabad-robotics', 'Anil Kumar', 'anil-kumar', 'Hyderabad', false, 'Part-time', '25,000 INR/mo', ARRAY['Python', 'OpenCV', 'PyTorch'], 'Work on object detection algorithms for custom robotic warehouse arm. Solid linear algebra understanding required.', 'http://localhost:3000/internships')
ON CONFLICT DO NOTHING;

-- Seed Events
INSERT INTO events (title, type, start_at, end_at, venue, format, host, description, seats, registered, tags) VALUES
('E-Cell Ideation Seminar', 'Founder Talk', NOW() + INTERVAL '2 days', NOW() + INTERVAL '2 days 3 hours', 'Auditorium 2, CBIT Campus', 'In person', 'CBIT Entrepreneurship Cell', 'Learn how to validate startup ideas, create quick wireframes, and pitch to college advisors.', 100, 42, ARRAY['Ideation', 'Pitching', 'Networking'])
ON CONFLICT DO NOTHING;

INSERT INTO events (title, type, start_at, end_at, venue, format, host, description, seats, registered, tags) VALUES
('Hyderabad Winter Web Hackathon', 'Hackathon', NOW() + INTERVAL '5 days', NOW() + INTERVAL '7 days', 'IT Labs Block, CBIT', 'Hybrid', 'CBIT Developer Society', '48-hour build-a-thon to create tools helping local students collaborate. Prizes up to 50,000 INR.', 150, 89, ARRAY['Hackathon', 'Coding', 'React', 'Node.js'])
ON CONFLICT DO NOTHING;

-- Seed News
INSERT INTO news (headline, source, summary) VALUES
('CBIT E-Cell Announces 10 Lakh Seed Fund Pool for Student Startups', 'CBIT E-Cell', 'The Entrepreneurship Cell has unveiled a seed funding grant of up to 10 lakhs for engineering startup prototypes created on campus.')
ON CONFLICT DO NOTHING;

INSERT INTO news (headline, source, summary) VALUES
('T-Hub Selects Two CBIT Alumni Startups for Incubation Program', 'T-Hub Media', 'CBIT student ideas in robotics and sustainability have successfully secured incubation space at T-Hub, Hyderabad.')
ON CONFLICT DO NOTHING;

-- Seed Sami (Founder) and Startup A
INSERT INTO users (id, email, name, role, headline, program, year) VALUES
('sami-uuid', 'sami@example.com', 'Sami', 'FOUNDER', 'Founder of A', '', '')
ON CONFLICT (id) DO NOTHING;

INSERT INTO founder_profiles (user_id, slug, title, company, company_slug, graduation_year, location, hiring, mentorship, bio) VALUES
('sami-uuid', 'sami', 'Founder', 'A', 'a', 2024, 'Hyderabad', TRUE, TRUE, 'Building A, a revolutionary automation suite for supply chain logistics.')
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO startups (slug, name, college, description, short_description, industry, funding_stage, founded_year, location, website, tech_stack, founder_slugs, team_size, active_users, annual_revenue, raised, highlights, tone) VALUES
('a', 'A', 'CBIT', 'Startup A is a next-generation optimization suite for supply chain management, designed by CBIT founders.', 'Next-gen automation suite for supply chains.', 'SaaS', 'Idea', 2025, 'Hyderabad', 'https://a-tech.io', ARRAY['React', 'Next.js', 'Node.js', 'PostgreSQL'], ARRAY['sami'], 2, '150', '$12,000', 'Bootstrapped', ARRAY['Winner of CBIT Hackathon 2025', 'T-Hub Incubated'], 'friendly')
ON CONFLICT (slug) DO NOTHING;

