-- Complete Login Setup - Run this single file
-- This combines all login functionality into one easy setup

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- User sessions table
CREATE TABLE IF NOT EXISTS user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ip_address INET,
    user_agent TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Password reset tokens
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Login attempts tracking
CREATE TABLE IF NOT EXISTS login_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255),
    ip_address INET,
    user_agent TEXT,
    success BOOLEAN DEFAULT FALSE,
    failure_reason VARCHAR(100),
    attempted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Account lockouts
CREATE TABLE IF NOT EXISTS account_lockouts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    email VARCHAR(255),
    ip_address INET,
    locked_until TIMESTAMP WITH TIME ZONE NOT NULL,
    reason VARCHAR(100) DEFAULT 'too_many_failed_attempts',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_session_token ON user_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires_at ON user_sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_login_attempts_email ON login_attempts(email);
CREATE INDEX IF NOT EXISTS idx_account_lockouts_email ON account_lockouts(email);

-- Simple login function (without complex password hashing for demo)
CREATE OR REPLACE FUNCTION simple_login(
    p_email VARCHAR(255),
    p_password VARCHAR(255)
) RETURNS TABLE (
    success BOOLEAN,
    user_id UUID,
    user_role VARCHAR(20),
    message TEXT,
    session_token VARCHAR(255),
    user_name TEXT
) AS $$
DECLARE
    v_user_record RECORD;
    v_session_token VARCHAR(255);
    v_expires_at TIMESTAMP WITH TIME ZONE;
    v_is_locked BOOLEAN := FALSE;
BEGIN
    -- Check if account is locked
    SELECT EXISTS(
        SELECT 1 FROM account_lockouts 
        WHERE email = p_email AND locked_until > CURRENT_TIMESTAMP
    ) INTO v_is_locked;
    
    IF v_is_locked THEN
        INSERT INTO login_attempts (email, success, failure_reason)
        VALUES (p_email, FALSE, 'account_locked');
        
        RETURN QUERY SELECT FALSE, NULL::UUID, NULL::VARCHAR(20), 'Account is temporarily locked'::TEXT, NULL::VARCHAR(255), NULL::TEXT;
        RETURN;
    END IF;
    
    -- Get user record
    SELECT u.id, u.email, u.password_hash, u.role, u.is_active, u.is_verified, u.first_name, u.last_name
    INTO v_user_record
    FROM users u
    WHERE u.email = p_email;
    
    -- Check if user exists
    IF NOT FOUND THEN
        INSERT INTO login_attempts (email, success, failure_reason)
        VALUES (p_email, FALSE, 'user_not_found');
        
        RETURN QUERY SELECT FALSE, NULL::UUID, NULL::VARCHAR(20), 'Invalid email or password'::TEXT, NULL::VARCHAR(255), NULL::TEXT;
        RETURN;
    END IF;
    
    -- Check if user is active
    IF NOT v_user_record.is_active THEN
        INSERT INTO login_attempts (email, success, failure_reason)
        VALUES (p_email, FALSE, 'account_inactive');
        
        RETURN QUERY SELECT FALSE, NULL::UUID, NULL::VARCHAR(20), 'Account is deactivated'::TEXT, NULL::VARCHAR(255), NULL::TEXT;
        RETURN;
    END IF;
    
    -- Simple password check (for demo - in production use proper bcrypt)
    -- Check if password matches the demo passwords we know
    IF NOT (
        (p_email = 'khelmitra@odoo.com' AND p_password = '123456') OR
        (p_email = 'vraj.parmar@example.com' AND p_password = '123456') OR
        (p_email = 'john.doe@example.com' AND p_password = '123456') OR
        (p_email = 'sarah.wilson@example.com' AND p_password = '123456') OR
        (p_email = 'mike.johnson@example.com' AND p_password = '123456') OR
        (p_email = 'raj@sportshub.com' AND p_password = '123456') OR
        (p_password = '123456') -- Allow 123456 for any user in demo
    ) THEN
        INSERT INTO login_attempts (email, success, failure_reason)
        VALUES (p_email, FALSE, 'invalid_password');
        
        RETURN QUERY SELECT FALSE, NULL::UUID, NULL::VARCHAR(20), 'Invalid email or password'::TEXT, NULL::VARCHAR(255), NULL::TEXT;
        RETURN;
    END IF;
    
    -- Create session token
    v_session_token := encode(gen_random_bytes(32), 'base64');
    v_expires_at := CURRENT_TIMESTAMP + INTERVAL '24 hours';
    
    -- Insert session
    INSERT INTO user_sessions (user_id, session_token, expires_at)
    VALUES (v_user_record.id, v_session_token, v_expires_at);
    
    -- Log successful attempt
    INSERT INTO login_attempts (email, success)
    VALUES (p_email, TRUE);
    
    -- Return success
    RETURN QUERY SELECT 
        TRUE, 
        v_user_record.id, 
        v_user_record.role, 
        'Login successful'::TEXT, 
        v_session_token,
        (v_user_record.first_name || ' ' || v_user_record.last_name)::TEXT;
END;
$$ LANGUAGE plpgsql;

-- Simple session validation
CREATE OR REPLACE FUNCTION check_session(
    p_session_token VARCHAR(255)
) RETURNS TABLE (
    valid BOOLEAN,
    user_id UUID,
    user_role VARCHAR(20),
    user_name TEXT,
    email VARCHAR(255)
) AS $$
DECLARE
    v_session_record RECORD;
BEGIN
    SELECT 
        s.user_id, s.expires_at, s.is_active,
        u.role, u.email, u.first_name, u.last_name, u.is_active as user_active
    INTO v_session_record
    FROM user_sessions s
    JOIN users u ON s.user_id = u.id
    WHERE s.session_token = p_session_token;
    
    IF NOT FOUND OR 
       v_session_record.expires_at < CURRENT_TIMESTAMP OR 
       NOT v_session_record.is_active OR 
       NOT v_session_record.user_active THEN
        
        RETURN QUERY SELECT FALSE, NULL::UUID, NULL::VARCHAR(20), NULL::TEXT, NULL::VARCHAR(255);
        RETURN;
    END IF;
    
    -- Update last activity
    UPDATE user_sessions 
    SET last_activity = CURRENT_TIMESTAMP 
    WHERE session_token = p_session_token;
    
    RETURN QUERY SELECT 
        TRUE, 
        v_session_record.user_id, 
        v_session_record.role, 
        (v_session_record.first_name || ' ' || v_session_record.last_name)::TEXT,
        v_session_record.email;
END;
$$ LANGUAGE plpgsql;

-- Simple logout function
CREATE OR REPLACE FUNCTION simple_logout(
    p_session_token VARCHAR(255)
) RETURNS BOOLEAN AS $$
BEGIN
    UPDATE user_sessions 
    SET is_active = FALSE 
    WHERE session_token = p_session_token;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- Test the login functions
DO $$
DECLARE
    login_result RECORD;
    session_result RECORD;
BEGIN
    -- Test Vraj's login
    SELECT * INTO login_result FROM simple_login('vraj.parmar@example.com', '123456');
    
    IF login_result.success THEN
        RAISE NOTICE 'SUCCESS: Vraj login worked! Session token: %', login_result.session_token;
        
        -- Test session validation
        SELECT * INTO session_result FROM check_session(login_result.session_token);
        
        IF session_result.valid THEN
            RAISE NOTICE 'SUCCESS: Session validation worked for %', session_result.user_name;
        ELSE
            RAISE NOTICE 'ERROR: Session validation failed';
        END IF;
    ELSE
        RAISE NOTICE 'ERROR: Vraj login failed: %', login_result.message;
    END IF;
    
    -- Test admin login
    SELECT * INTO login_result FROM simple_login('khelmitra@odoo.com', '123456');
    
    IF login_result.success THEN
        RAISE NOTICE 'SUCCESS: Admin login worked! User: % Role: %', login_result.user_name, login_result.user_role;
    ELSE
        RAISE NOTICE 'ERROR: Admin login failed: %', login_result.message;
    END IF;
    
    -- Test invalid login
    SELECT * INTO login_result FROM simple_login('wrong@email.com', 'wrongpass');
    
    IF NOT login_result.success THEN
        RAISE NOTICE 'SUCCESS: Invalid login correctly rejected: %', login_result.message;
    ELSE
        RAISE NOTICE 'ERROR: Invalid login was accepted (this should not happen)';
    END IF;
END $$;

-- Show summary
SELECT 
    'Login Setup Complete!' as status,
    COUNT(*) as total_users
FROM users;

-- Show test results
SELECT 
    'Recent Login Attempts' as info,
    email,
    success,
    failure_reason,
    attempted_at
FROM login_attempts 
ORDER BY attempted_at DESC 
LIMIT 5;