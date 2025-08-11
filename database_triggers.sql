-- QuickCourt Database Triggers and Functions
-- Automated data maintenance and business logic enforcement

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_player_profiles_updated_at BEFORE UPDATE ON player_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_owner_profiles_updated_at BEFORE UPDATE ON owner_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_courts_updated_at BEFORE UPDATE ON courts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON matches
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_complaints_updated_at BEFORE UPDATE ON complaints
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payment_transactions_updated_at BEFORE UPDATE ON payment_transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_system_settings_updated_at BEFORE UPDATE ON system_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update player statistics
CREATE OR REPLACE FUNCTION update_player_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        -- Update total bookings for player
        UPDATE player_profiles 
        SET total_bookings = (
            SELECT COUNT(*) 
            FROM bookings 
            WHERE player_id = NEW.player_id 
            AND status IN ('confirmed', 'completed')
        )
        WHERE user_id = NEW.player_id;
        
        RETURN NEW;
    END IF;
    
    IF TG_OP = 'DELETE' THEN
        -- Update total bookings for player
        UPDATE player_profiles 
        SET total_bookings = (
            SELECT COUNT(*) 
            FROM bookings 
            WHERE player_id = OLD.player_id 
            AND status IN ('confirmed', 'completed')
        )
        WHERE user_id = OLD.player_id;
        
        RETURN OLD;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update player stats when bookings change
CREATE TRIGGER update_player_booking_stats
    AFTER INSERT OR UPDATE OR DELETE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_player_stats();

-- Function to update court statistics
CREATE OR REPLACE FUNCTION update_court_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        -- Update court statistics
        UPDATE courts 
        SET 
            total_bookings = (
                SELECT COUNT(*) 
                FROM bookings 
                WHERE court_id = NEW.court_id 
                AND status IN ('confirmed', 'completed')
            ),
            total_revenue = (
                SELECT COALESCE(SUM(total_amount), 0) 
                FROM bookings 
                WHERE court_id = NEW.court_id 
                AND status = 'completed'
            )
        WHERE id = NEW.court_id;
        
        RETURN NEW;
    END IF;
    
    IF TG_OP = 'DELETE' THEN
        -- Update court statistics
        UPDATE courts 
        SET 
            total_bookings = (
                SELECT COUNT(*) 
                FROM bookings 
                WHERE court_id = OLD.court_id 
                AND status IN ('confirmed', 'completed')
            ),
            total_revenue = (
                SELECT COALESCE(SUM(total_amount), 0) 
                FROM bookings 
                WHERE court_id = OLD.court_id 
                AND status = 'completed'
            )
        WHERE id = OLD.court_id;
        
        RETURN OLD;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update court stats when bookings change
CREATE TRIGGER update_court_booking_stats
    AFTER INSERT OR UPDATE OR DELETE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_court_stats();

-- Function to update owner statistics
CREATE OR REPLACE FUNCTION update_owner_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        -- Update owner statistics
        UPDATE owner_profiles 
        SET 
            total_courts = (
                SELECT COUNT(*) 
                FROM courts 
                WHERE owner_id = NEW.owner_id 
                AND is_active = true
            ),
            total_revenue = (
                SELECT COALESCE(SUM(c.total_revenue), 0)
                FROM courts c
                WHERE c.owner_id = NEW.owner_id
            )
        WHERE user_id = NEW.owner_id;
        
        RETURN NEW;
    END IF;
    
    IF TG_OP = 'DELETE' THEN
        -- Update owner statistics
        UPDATE owner_profiles 
        SET 
            total_courts = (
                SELECT COUNT(*) 
                FROM courts 
                WHERE owner_id = OLD.owner_id 
                AND is_active = true
            ),
            total_revenue = (
                SELECT COALESCE(SUM(c.total_revenue), 0)
                FROM courts c
                WHERE c.owner_id = OLD.owner_id
            )
        WHERE user_id = OLD.owner_id;
        
        RETURN OLD;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update owner stats when courts change
CREATE TRIGGER update_owner_court_stats
    AFTER INSERT OR UPDATE OR DELETE ON courts
    FOR EACH ROW EXECUTE FUNCTION update_owner_stats();

-- Function to update match participant count
CREATE OR REPLACE FUNCTION update_match_participants()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- Increment current players when someone joins
        IF NEW.status = 'joined' THEN
            UPDATE matches 
            SET current_players = current_players + 1
            WHERE id = NEW.match_id;
            
            -- Update match status based on capacity
            UPDATE matches 
            SET status = CASE 
                WHEN current_players >= max_players THEN 'full'
                WHEN current_players >= max_players - 2 THEN 'almost-full'
                ELSE 'open'
            END
            WHERE id = NEW.match_id;
        END IF;
        
        RETURN NEW;
    END IF;
    
    IF TG_OP = 'UPDATE' THEN
        -- Handle status changes
        IF OLD.status != NEW.status THEN
            IF OLD.status = 'joined' AND NEW.status != 'joined' THEN
                -- Player left
                UPDATE matches 
                SET current_players = current_players - 1
                WHERE id = NEW.match_id;
            ELSIF OLD.status != 'joined' AND NEW.status = 'joined' THEN
                -- Player joined
                UPDATE matches 
                SET current_players = current_players + 1
                WHERE id = NEW.match_id;
            END IF;
            
            -- Update match status based on capacity
            UPDATE matches 
            SET status = CASE 
                WHEN current_players >= max_players THEN 'full'
                WHEN current_players >= max_players - 2 THEN 'almost-full'
                ELSE 'open'
            END
            WHERE id = NEW.match_id;
        END IF;
        
        RETURN NEW;
    END IF;
    
    IF TG_OP = 'DELETE' THEN
        -- Decrement current players when someone leaves
        IF OLD.status = 'joined' THEN
            UPDATE matches 
            SET current_players = current_players - 1
            WHERE id = OLD.match_id;
            
            -- Update match status based on capacity
            UPDATE matches 
            SET status = CASE 
                WHEN current_players >= max_players THEN 'full'
                WHEN current_players >= max_players - 2 THEN 'almost-full'
                ELSE 'open'
            END
            WHERE id = OLD.match_id;
        END IF;
        
        RETURN OLD;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update match participant count
CREATE TRIGGER update_match_participant_count
    AFTER INSERT OR UPDATE OR DELETE ON match_participants
    FOR EACH ROW EXECUTE FUNCTION update_match_participants();

-- Function to calculate and update ratings
CREATE OR REPLACE FUNCTION update_ratings()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        -- Update court rating
        IF NEW.court_id IS NOT NULL THEN
            UPDATE courts 
            SET rating = (
                SELECT ROUND(AVG(rating::numeric), 1)
                FROM reviews 
                WHERE court_id = NEW.court_id
            )
            WHERE id = NEW.court_id;
        END IF;
        
        -- Update user rating (player or owner)
        IF NEW.reviewee_id IS NOT NULL THEN
            UPDATE player_profiles 
            SET rating = (
                SELECT ROUND(AVG(rating::numeric), 1)
                FROM reviews 
                WHERE reviewee_id = NEW.reviewee_id
                AND review_type = 'player'
            )
            WHERE user_id = NEW.reviewee_id;
            
            UPDATE owner_profiles 
            SET rating = (
                SELECT ROUND(AVG(rating::numeric), 1)
                FROM reviews 
                WHERE reviewee_id = NEW.reviewee_id
                AND review_type = 'owner'
            )
            WHERE user_id = NEW.reviewee_id;
        END IF;
        
        RETURN NEW;
    END IF;
    
    IF TG_OP = 'DELETE' THEN
        -- Update court rating
        IF OLD.court_id IS NOT NULL THEN
            UPDATE courts 
            SET rating = (
                SELECT COALESCE(ROUND(AVG(rating::numeric), 1), 0)
                FROM reviews 
                WHERE court_id = OLD.court_id
            )
            WHERE id = OLD.court_id;
        END IF;
        
        -- Update user rating (player or owner)
        IF OLD.reviewee_id IS NOT NULL THEN
            UPDATE player_profiles 
            SET rating = (
                SELECT COALESCE(ROUND(AVG(rating::numeric), 1), 0)
                FROM reviews 
                WHERE reviewee_id = OLD.reviewee_id
                AND review_type = 'player'
            )
            WHERE user_id = OLD.reviewee_id;
            
            UPDATE owner_profiles 
            SET rating = (
                SELECT COALESCE(ROUND(AVG(rating::numeric), 1), 0)
                FROM reviews 
                WHERE reviewee_id = OLD.reviewee_id
                AND review_type = 'owner'
            )
            WHERE user_id = OLD.reviewee_id;
        END IF;
        
        RETURN OLD;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update ratings when reviews change
CREATE TRIGGER update_entity_ratings
    AFTER INSERT OR UPDATE OR DELETE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_ratings();

-- Function to prevent double booking
CREATE OR REPLACE FUNCTION prevent_double_booking()
RETURNS TRIGGER AS $$
BEGIN
    -- Check for overlapping bookings
    IF EXISTS (
        SELECT 1 
        FROM bookings 
        WHERE court_id = NEW.court_id 
        AND booking_date = NEW.booking_date
        AND status IN ('confirmed', 'pending')
        AND id != COALESCE(NEW.id, uuid_generate_v4())
        AND (
            (start_time <= NEW.start_time AND end_time > NEW.start_time) OR
            (start_time < NEW.end_time AND end_time >= NEW.end_time) OR
            (start_time >= NEW.start_time AND end_time <= NEW.end_time)
        )
    ) THEN
        RAISE EXCEPTION 'Court is already booked for this time slot';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to prevent double booking
CREATE TRIGGER prevent_court_double_booking
    BEFORE INSERT OR UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION prevent_double_booking();

-- Function to create audit log entries
CREATE OR REPLACE FUNCTION create_audit_log()
RETURNS TRIGGER AS $$
DECLARE
    audit_user_id UUID;
BEGIN
    -- Try to get the user_id from the record, otherwise use NULL
    audit_user_id := NULL;
    
    -- For tables that have user_id or player_id columns
    IF TG_TABLE_NAME = 'bookings' THEN
        audit_user_id := COALESCE(NEW.player_id, OLD.player_id);
    ELSIF TG_TABLE_NAME = 'courts' THEN
        audit_user_id := COALESCE(NEW.owner_id, OLD.owner_id);
    ELSIF TG_TABLE_NAME = 'matches' THEN
        audit_user_id := COALESCE(NEW.organizer_id, OLD.organizer_id);
    ELSIF TG_TABLE_NAME = 'users' THEN
        audit_user_id := COALESCE(NEW.id, OLD.id);
    END IF;
    
    INSERT INTO audit_logs (
        user_id,
        action,
        table_name,
        record_id,
        old_values,
        new_values
    ) VALUES (
        audit_user_id,
        TG_OP,
        TG_TABLE_NAME,
        COALESCE(NEW.id, OLD.id),
        CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
        CASE WHEN TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN row_to_json(NEW) ELSE NULL END
    );
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Apply audit logging to critical tables
CREATE TRIGGER audit_users
    AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_bookings
    AFTER INSERT OR UPDATE OR DELETE ON bookings
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_courts
    AFTER INSERT OR UPDATE OR DELETE ON courts
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_matches
    AFTER INSERT OR UPDATE OR DELETE ON matches
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_payment_transactions
    AFTER INSERT OR UPDATE OR DELETE ON payment_transactions
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();