-- QuickCourt Database Indexes
-- Performance optimization indexes for the QuickCourt platform

-- Users table indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_is_active ON users(is_active);
CREATE INDEX idx_users_created_at ON users(created_at);

-- Player profiles indexes
CREATE INDEX idx_player_profiles_user_id ON player_profiles(user_id);
CREATE INDEX idx_player_profiles_rating ON player_profiles(rating);

-- Owner profiles indexes
CREATE INDEX idx_owner_profiles_user_id ON owner_profiles(user_id);
CREATE INDEX idx_owner_profiles_verification_status ON owner_profiles(verification_status);
CREATE INDEX idx_owner_profiles_rating ON owner_profiles(rating);

-- Sports indexes
CREATE INDEX idx_sports_name ON sports(name);
CREATE INDEX idx_sports_is_active ON sports(is_active);

-- Courts table indexes
CREATE INDEX idx_courts_owner_id ON courts(owner_id);
CREATE INDEX idx_courts_location ON courts(location);
CREATE INDEX idx_courts_sports ON courts USING GIN(sports);
CREATE INDEX idx_courts_is_active ON courts(is_active);
CREATE INDEX idx_courts_approval_status ON courts(approval_status);
CREATE INDEX idx_courts_rating ON courts(rating);
CREATE INDEX idx_courts_price_per_hour ON courts(price_per_hour);
CREATE INDEX idx_courts_lat_lng ON courts(latitude, longitude);

-- Court schedules indexes
CREATE INDEX idx_court_schedules_court_id ON court_schedules(court_id);
CREATE INDEX idx_court_schedules_day_of_week ON court_schedules(day_of_week);
CREATE INDEX idx_court_schedules_is_available ON court_schedules(is_available);

-- Bookings table indexes
CREATE INDEX idx_bookings_player_id ON bookings(player_id);
CREATE INDEX idx_bookings_court_id ON bookings(court_id);
CREATE INDEX idx_bookings_booking_date ON bookings(booking_date);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_payment_status ON bookings(payment_status);
CREATE INDEX idx_bookings_created_at ON bookings(created_at);
CREATE INDEX idx_bookings_date_time ON bookings(booking_date, start_time);

-- Matches table indexes
CREATE INDEX idx_matches_organizer_id ON matches(organizer_id);
CREATE INDEX idx_matches_court_id ON matches(court_id);
CREATE INDEX idx_matches_sport ON matches(sport);
CREATE INDEX idx_matches_match_date ON matches(match_date);
CREATE INDEX idx_matches_status ON matches(status);
CREATE INDEX idx_matches_skill_level ON matches(skill_level);
CREATE INDEX idx_matches_is_private ON matches(is_private);
CREATE INDEX idx_matches_date_time ON matches(match_date, start_time);

-- Match participants indexes
CREATE INDEX idx_match_participants_match_id ON match_participants(match_id);
CREATE INDEX idx_match_participants_player_id ON match_participants(player_id);
CREATE INDEX idx_match_participants_status ON match_participants(status);

-- Reviews indexes
CREATE INDEX idx_reviews_reviewer_id ON reviews(reviewer_id);
CREATE INDEX idx_reviews_reviewee_id ON reviews(reviewee_id);
CREATE INDEX idx_reviews_court_id ON reviews(court_id);
CREATE INDEX idx_reviews_booking_id ON reviews(booking_id);
CREATE INDEX idx_reviews_match_id ON reviews(match_id);
CREATE INDEX idx_reviews_review_type ON reviews(review_type);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_created_at ON reviews(created_at);

-- Complaints indexes
CREATE INDEX idx_complaints_complainant_id ON complaints(complainant_id);
CREATE INDEX idx_complaints_category ON complaints(category);
CREATE INDEX idx_complaints_priority ON complaints(priority);
CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_complaints_assigned_to ON complaints(assigned_to);
CREATE INDEX idx_complaints_created_at ON complaints(created_at);

-- Notifications indexes
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

-- Payment transactions indexes
CREATE INDEX idx_payment_transactions_user_id ON payment_transactions(user_id);
CREATE INDEX idx_payment_transactions_booking_id ON payment_transactions(booking_id);
CREATE INDEX idx_payment_transactions_match_id ON payment_transactions(match_id);
CREATE INDEX idx_payment_transactions_status ON payment_transactions(status);
CREATE INDEX idx_payment_transactions_transaction_id ON payment_transactions(transaction_id);
CREATE INDEX idx_payment_transactions_created_at ON payment_transactions(created_at);

-- System settings indexes
CREATE INDEX idx_system_settings_key ON system_settings(key);
CREATE INDEX idx_system_settings_is_public ON system_settings(is_public);

-- Audit logs indexes
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_table_name ON audit_logs(table_name);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- Composite indexes for common queries
CREATE INDEX idx_bookings_player_status_date ON bookings(player_id, status, booking_date);
CREATE INDEX idx_courts_active_location ON courts(is_active, location) WHERE is_active = true;
CREATE INDEX idx_matches_open_date ON matches(status, match_date) WHERE status IN ('open', 'almost-full');
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read) WHERE is_read = false;