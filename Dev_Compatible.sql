-- PicklePro Database Schema (Compatible with PostgreSQL 17.4)
-- Extracted and fixed from Dev.sql binary dump

-- Set client encoding
SET client_encoding = 'UTF8';

-- Users table
CREATE TABLE IF NOT EXISTS public.users (
    id SERIAL PRIMARY KEY,
    fullname VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone_no VARCHAR(15),
    age INTEGER,
    gender VARCHAR(10),
    level_of_game VARCHAR(50),
    password VARCHAR(100) NOT NULL,
    user_type VARCHAR(50) DEFAULT 'player'
);

-- Owners table
CREATE TABLE IF NOT EXISTS public.owners (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    location VARCHAR(255),
    number_of_courts INTEGER,
    password VARCHAR(255) NOT NULL,
    phone_number VARCHAR(20)
);

-- Matches table
CREATE TABLE IF NOT EXISTS public.matches (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES public.users(id) ON DELETE CASCADE,
    date_time TIMESTAMP,
    location VARCHAR(255),
    players_required INTEGER,
    level_of_game VARCHAR(50)
);

-- Match Participants table
CREATE TABLE IF NOT EXISTS public.matchparticipants (
    id SERIAL PRIMARY KEY,
    match_id INTEGER REFERENCES public.matches(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES public.users(id) ON DELETE CASCADE,
    join_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(match_id, user_id)
);

-- Tournaments table
CREATE TABLE IF NOT EXISTS public.tournaments (
    id SERIAL PRIMARY KEY,
    owner_id INTEGER REFERENCES public.owners(id) ON DELETE CASCADE,
    tournament_name VARCHAR(100),
    tournament_date DATE,
    start_time TIME,
    location VARCHAR(255),
    entry_fee NUMERIC(10,2),
    number_of_team INTEGER,
    phone VARCHAR(50)
);

-- Tournament Teams table
CREATE TABLE IF NOT EXISTS public.tournamentteams (
    id SERIAL PRIMARY KEY,
    tournament_id INTEGER REFERENCES public.tournaments(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES public.users(id) ON DELETE CASCADE,
    team_name VARCHAR(100) NOT NULL,
    player1_name VARCHAR(100) NOT NULL,
    player2_name VARCHAR(100) NOT NULL,
    captain_phone VARCHAR(20),
    CONSTRAINT tournamentteams_check CHECK (player1_name <> player2_name)
);

-- Join Requests table
CREATE TABLE IF NOT EXISTS public.join_requests (
    id SERIAL PRIMARY KEY,
    match_id INTEGER REFERENCES public.matches(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES public.users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'pending' NOT NULL,
    request_time TIMESTAMP DEFAULT NOW()
);

-- User Notifications table
CREATE TABLE IF NOT EXISTS public.user_notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    match_id INTEGER REFERENCES public.matches(id) ON DELETE CASCADE,
    join_request_id INTEGER REFERENCES public.join_requests(id) ON DELETE CASCADE,
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_owners_email ON public.owners(email);
CREATE INDEX IF NOT EXISTS idx_matches_user_id ON public.matches(user_id);
CREATE INDEX IF NOT EXISTS idx_matches_date_time ON public.matches(date_time);
CREATE INDEX IF NOT EXISTS idx_matchparticipants_match_id ON public.matchparticipants(match_id);
CREATE INDEX IF NOT EXISTS idx_matchparticipants_user_id ON public.matchparticipants(user_id);
CREATE INDEX IF NOT EXISTS idx_tournaments_owner_id ON public.tournaments(owner_id);
CREATE INDEX IF NOT EXISTS idx_tournaments_date ON public.tournaments(tournament_date);
CREATE INDEX IF NOT EXISTS idx_tournamentteams_tournament_id ON public.tournamentteams(tournament_id);
CREATE INDEX IF NOT EXISTS idx_join_requests_match_id ON public.join_requests(match_id);
CREATE INDEX IF NOT EXISTS idx_join_requests_user_id ON public.join_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_user_notifications_user_id ON public.user_notifications(user_id);

-- Insert some sample data for testing
INSERT INTO public.users (fullname, email, phone_no, age, gender, level_of_game, password, user_type) VALUES
('John Doe', 'john@example.com', '1234567890', 25, 'Male', 'Intermediate', 'hashed_password_here', 'player'),
('Jane Smith', 'jane@example.com', '0987654321', 30, 'Female', 'Advanced', 'hashed_password_here', 'player')
ON CONFLICT (email) DO NOTHING;

INSERT INTO public.owners (full_name, email, location, number_of_courts, password, phone_number) VALUES
('Sports Complex Owner', 'owner@sports.com', 'Downtown Sports Complex', 4, 'hashed_password_here', '5551234567')
ON CONFLICT (email) DO NOTHING;

-- Create a function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at columns to tables that need them
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();
ALTER TABLE public.owners ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();

-- Create triggers for updated_at (only for tables that have the column)
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_owners_updated_at BEFORE UPDATE ON public.owners FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON public.matches FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tournaments_updated_at BEFORE UPDATE ON public.tournaments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();



