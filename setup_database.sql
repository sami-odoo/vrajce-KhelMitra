-- QuickCourt Database Setup Script
-- Complete database setup for the QuickCourt sports booking platform

-- Create database (run this separately as a superuser)
-- CREATE DATABASE quickcourt;
-- \c quickcourt;

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis"; -- For location-based queries (optional)

-- Set timezone
SET timezone = 'UTC';

-- Create schema for better organization (optional)
-- CREATE SCHEMA IF NOT EXISTS quickcourt;
-- SET search_path TO quickcourt, public;

-- Note: On Windows, \i might not work properly with relative paths
-- If you get file not found errors, run each file separately:
-- psql -U postgres -d khelmitra -f database_schema.sql
-- psql -U postgres -d khelmitra -f database_indexes.sql  
-- psql -U postgres -d khelmitra -f database_triggers.sql
-- psql -U postgres -d khelmitra -f sample_data.sql

-- Try to execute the files (may need absolute paths on Windows)
\i database_schema.sql
\i database_indexes.sql
\i database_triggers.sql
\i sample_data.sql

-- Create views for common queries
CREATE OR REPLACE VIEW active_courts AS
SELECT 
    c.*,
    u.first_name || ' ' || u.last_name as owner_name,
    u.email as owner_email,
    op.business_name,
    op.rating as owner_rating
FROM courts c
JOIN users u ON c.owner_id = u.id
JOIN owner_profiles op ON u.id = op.user_id
WHERE c.is_active = true AND c.approval_status = 'approved';

CREATE OR REPLACE VIEW available_matches AS
SELECT 
    m.*,
    u.first_name || ' ' || u.last_name as organizer_name,
    u.avatar_url as organizer_avatar,
    pp.rating as organizer_rating,
    c.name as court_name,
    c.location as court_location,
    c.images[1] as court_image,
    (m.max_players - m.current_players) as spots_available
FROM matches m
JOIN users u ON m.organizer_id = u.id
JOIN player_profiles pp ON u.id = pp.user_id
JOIN courts c ON m.court_id = c.id
WHERE m.status IN ('open', 'almost-full') 
AND m.match_date >= CURRENT_DATE;

CREATE OR REPLACE VIEW user_bookings AS
SELECT 
    b.*,
    u.first_name || ' ' || u.last_name as player_name,
    u.email as player_email,
    c.name as court_name,
    c.location as court_location,
    c.images[1] as court_image,
    owner.first_name || ' ' || owner.last_name as owner_name
FROM bookings b
JOIN users u ON b.player_id = u.id
JOIN courts c ON b.court_id = c.id
JOIN users owner ON c.owner_id = owner.id;

CREATE OR REPLACE VIEW court_analytics AS
SELECT 
    c.id,
    c.name,
    c.location,
    c.price_per_hour,
    c.rating,
    c.total_bookings,
    c.total_revenue,
    COUNT(DISTINCT DATE_TRUNC('month', b.booking_date)) as active_months,
    AVG(b.total_amount) as avg_booking_amount,
    COUNT(CASE WHEN b.booking_date >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as bookings_last_30_days,
    SUM(CASE WHEN b.booking_date >= CURRENT_DATE - INTERVAL '30 days' THEN b.total_amount ELSE 0 END) as revenue_last_30_days
FROM courts c
LEFT JOIN bookings b ON c.id = b.court_id AND b.status IN ('confirmed', 'completed')
WHERE c.is_active = true
GROUP BY c.id, c.name, c.location, c.price_per_hour, c.rating, c.total_bookings, c.total_revenue;

-- Create functions for common operations
CREATE OR REPLACE FUNCTION get_available_time_slots(
    p_court_id UUID,
    p_date DATE
) RETURNS TABLE (
    time_slot TIME,
    is_available BOOLEAN,
    price DECIMAL(8,2)
) AS $$
BEGIN
    RETURN QUERY
    WITH time_slots AS (
        SELECT generate_series(
            '06:00'::time,
            '22:00'::time,
            '1 hour'::interval
        )::time AS slot_time
    ),
    booked_slots AS (
        SELECT start_time, end_time
        FROM bookings
        WHERE court_id = p_court_id
        AND booking_date = p_date
        AND status IN ('confirmed', 'pending')
    )
    SELECT 
        ts.slot_time,
        NOT EXISTS (
            SELECT 1 FROM booked_slots bs
            WHERE ts.slot_time >= bs.start_time 
            AND ts.slot_time < bs.end_time
        ) as is_available,
        c.price_per_hour
    FROM time_slots ts
    CROSS JOIN courts c
    WHERE c.id = p_court_id
    ORDER BY ts.slot_time;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION search_courts(
    p_location TEXT DEFAULT NULL,
    p_sport TEXT DEFAULT NULL,
    p_max_price DECIMAL DEFAULT NULL,
    p_min_rating DECIMAL DEFAULT NULL,
    p_limit INTEGER DEFAULT 20,
    p_offset INTEGER DEFAULT 0
) RETURNS TABLE (
    court_id UUID,
    court_name VARCHAR(255),
    description TEXT,
    location VARCHAR(255),
    sports TEXT[],
    amenities TEXT[],
    price_per_hour DECIMAL(8,2),
    rating DECIMAL(2,1),
    total_bookings INTEGER,
    owner_name TEXT,
    images TEXT[]
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.id,
        c.name,
        c.description,
        c.location,
        c.sports,
        c.amenities,
        c.price_per_hour,
        c.rating,
        c.total_bookings,
        u.first_name || ' ' || u.last_name,
        c.images
    FROM courts c
    JOIN users u ON c.owner_id = u.id
    WHERE c.is_active = true 
    AND c.approval_status = 'approved'
    AND (p_location IS NULL OR c.location ILIKE '%' || p_location || '%')
    AND (p_sport IS NULL OR p_sport = ANY(c.sports))
    AND (p_max_price IS NULL OR c.price_per_hour <= p_max_price)
    AND (p_min_rating IS NULL OR c.rating >= p_min_rating)
    ORDER BY c.rating DESC, c.total_bookings DESC
    LIMIT p_limit OFFSET p_offset;
END;
$$ LANGUAGE plpgsql;

-- Create roles and permissions
CREATE ROLE quickcourt_admin;
CREATE ROLE quickcourt_owner;
CREATE ROLE quickcourt_player;
CREATE ROLE quickcourt_readonly;

-- Grant permissions to roles
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO quickcourt_admin;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO quickcourt_admin;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO quickcourt_admin;

-- Owner permissions
GRANT SELECT, INSERT, UPDATE ON users, owner_profiles, courts, court_schedules TO quickcourt_owner;
GRANT SELECT ON bookings, matches, reviews, notifications, payment_transactions TO quickcourt_owner;
GRANT UPDATE ON courts WHERE owner_id = current_user_id() TO quickcourt_owner; -- This would need a custom function

-- Player permissions  
GRANT SELECT, INSERT, UPDATE ON users, player_profiles TO quickcourt_player;
GRANT SELECT ON courts, court_schedules, matches TO quickcourt_player;
GRANT SELECT, INSERT, UPDATE ON bookings, match_participants, reviews, notifications WHERE user_id = current_user_id() TO quickcourt_player;

-- Readonly permissions
GRANT SELECT ON ALL TABLES IN SCHEMA public TO quickcourt_readonly;

-- Create backup and maintenance procedures
CREATE OR REPLACE FUNCTION cleanup_old_data() RETURNS void AS $$
BEGIN
    -- Delete old notifications (older than 90 days)
    DELETE FROM notifications 
    WHERE created_at < CURRENT_DATE - INTERVAL '90 days' AND is_read = true;
    
    -- Delete old audit logs (older than 1 year)
    DELETE FROM audit_logs 
    WHERE created_at < CURRENT_DATE - INTERVAL '1 year';
    
    -- Archive completed bookings older than 2 years
    -- This would typically move data to an archive table
    
    RAISE NOTICE 'Cleanup completed successfully';
END;
$$ LANGUAGE plpgsql;

-- Schedule cleanup (this would typically be done via cron or pg_cron extension)
-- SELECT cron.schedule('cleanup-old-data', '0 2 * * 0', 'SELECT cleanup_old_data();');

-- Performance monitoring queries
CREATE OR REPLACE VIEW performance_stats AS
SELECT 
    schemaname,
    tablename,
    attname,
    n_distinct,
    correlation
FROM pg_stats 
WHERE schemaname = 'public'
ORDER BY tablename, attname;

-- Final setup confirmation
DO $$
BEGIN
    RAISE NOTICE 'QuickCourt database setup completed successfully!';
    RAISE NOTICE 'Tables created: %', (SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE');
    RAISE NOTICE 'Indexes created: %', (SELECT count(*) FROM pg_indexes WHERE schemaname = 'public');
    RAISE NOTICE 'Functions created: %', (SELECT count(*) FROM information_schema.routines WHERE routine_schema = 'public');
    RAISE NOTICE 'Sample users: %', (SELECT count(*) FROM users);
    RAISE NOTICE 'Sample courts: %', (SELECT count(*) FROM courts);
    RAISE NOTICE 'Sample bookings: %', (SELECT count(*) FROM bookings);
END $$;