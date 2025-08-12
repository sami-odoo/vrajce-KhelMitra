-- Create Test User for PicklePro
-- This script creates a dummy user for testing purposes

-- First, let's create a test user with a simple password
-- Password: test123 (hashed with bcrypt)
-- You can use this to login: email: test@picklepro.com, password: test123

INSERT INTO public.users (
    fullname, 
    email, 
    phone_no, 
    age, 
    gender, 
    level_of_game, 
    password, 
    user_type
) VALUES (
    'Test User',
    'test@picklepro.com',
    '9876543210',
    28,
    'Male',
    'Intermediate',
    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', -- This is 'test123' hashed
    'player'
) ON CONFLICT (email) DO NOTHING;

-- Create a test facility owner
INSERT INTO public.owners (
    full_name,
    email,
    location,
    number_of_courts,
    password,
    phone_number
) VALUES (
    'Test Facility Owner',
    'owner@testfacility.com',
    'Test Sports Complex, Downtown',
    3,
    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', -- This is 'test123' hashed
    '5551234567'
) ON CONFLICT (email) DO NOTHING;

-- Create some test matches
INSERT INTO public.matches (
    user_id,
    date_time,
    location,
    players_required,
    level_of_game
) VALUES 
(1, NOW() + INTERVAL '2 days', 'Test Court 1', 4, 'Intermediate'),
(1, NOW() + INTERVAL '5 days', 'Test Court 2', 6, 'Advanced')
ON CONFLICT DO NOTHING;

-- Create a test tournament
INSERT INTO public.tournaments (
    owner_id,
    tournament_name,
    tournament_date,
    start_time,
    location,
    entry_fee,
    number_of_team,
    phone
) VALUES (
    1,
    'Test Tournament 2024',
    CURRENT_DATE + INTERVAL '10 days',
    '14:00:00',
    'Test Sports Complex',
    25.00,
    8,
    '5551234567'
) ON CONFLICT DO NOTHING;

-- Display the created test data
SELECT 'Test User Created:' as info, fullname, email, user_type FROM public.users WHERE email = 'test@picklepro.com';

SELECT 'Test Owner Created:' as info, full_name, email, location FROM public.owners WHERE email = 'owner@testfacility.com';

SELECT 'Test Matches Created:' as info, COUNT(*) as match_count FROM public.matches;

SELECT 'Test Tournament Created:' as info, COUNT(*) as tournament_count FROM public.tournaments;



