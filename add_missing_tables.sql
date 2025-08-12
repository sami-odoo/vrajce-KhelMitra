-- Add Missing Tables for PicklePro Backend
-- This script adds the tournament_registrations table and other missing tables

-- Tournament Registrations table (Missing from Dev_Compatible.sql)
CREATE TABLE IF NOT EXISTS public.tournament_registrations (
    id SERIAL PRIMARY KEY,
    tournament_id INTEGER REFERENCES public.tournaments(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES public.users(id) ON DELETE CASCADE,
    team_name VARCHAR(100) NOT NULL,
    player1_name VARCHAR(100) NOT NULL,
    player1_phone VARCHAR(20),
    player2_name VARCHAR(100),
    player2_phone VARCHAR(20),
    registration_date TIMESTAMP DEFAULT NOW(),
    status VARCHAR(20) DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'waitlist')),
    UNIQUE(tournament_id, user_id)
);

-- Create indexes for the new table
CREATE INDEX IF NOT EXISTS idx_tournament_registrations_tournament_id ON public.tournament_registrations(tournament_id);
CREATE INDEX IF NOT EXISTS idx_tournament_registrations_user_id ON public.tournament_registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_tournament_registrations_date ON public.tournament_registrations(registration_date);

-- Add updated_at column to tournament_registrations
ALTER TABLE public.tournament_registrations ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();

-- Create trigger for updated_at
CREATE TRIGGER update_tournament_registrations_updated_at 
    BEFORE UPDATE ON public.tournament_registrations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample tournament registrations for testing
INSERT INTO public.tournament_registrations (
    tournament_id, 
    user_id, 
    team_name, 
    player1_name, 
    player1_phone, 
    player2_name, 
    player2_phone
) VALUES 
(1, 1, 'Test Team Alpha', 'Test User', '9876543210', 'Jane Smith', '0987654321')
ON CONFLICT DO NOTHING;

-- Display what was created
SELECT 'Tournament Registrations Table Created' as info;
SELECT COUNT(*) as registration_count FROM public.tournament_registrations;
