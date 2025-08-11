-- =======================================
-- QuickCourt Database Schema
-- Roles: Player, Court Owner, Admin
-- Sports Booking + Match Management
-- =======================================

-- ===== ENUMS =====
CREATE TYPE user_role AS ENUM ('player', 'owner', 'admin');
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'cancelled', 'completed');
CREATE TYPE owner_verification_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE match_status AS ENUM ('open', 'full', 'cancelled', 'completed');
CREATE TYPE join_request_status AS ENUM ('pending', 'accepted', 'rejected');
CREATE TYPE gender_type AS ENUM ('male', 'female', 'other');

-- ===== USERS =====
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    avatar_url TEXT,
    role user_role NOT NULL DEFAULT 'player',
    age INT,
    gender gender_type,
    active_in_sports INT DEFAULT 0 CHECK (active_in_sports >= 0 AND active_in_sports <= 10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== SPORTS =====
CREATE TABLE sports (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

-- Seed sports
INSERT INTO sports (name) VALUES
('Cricket'), ('Table Tennis'), ('Badminton'), ('Pickleball');

-- ===== COURT OWNERS =====
CREATE TABLE court_owners (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    business_name VARCHAR(150) NOT NULL,
    gst_number VARCHAR(20) NOT NULL,
    proof_document_url TEXT,
    address TEXT NOT NULL,
    latitude DECIMAL(9,6),
    longitude DECIMAL(9,6),
    verification_status owner_verification_status DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== COURTS =====
CREATE TABLE courts (
    id SERIAL PRIMARY KEY,
    owner_id INT REFERENCES court_owners(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    location TEXT NOT NULL,
    latitude DECIMAL(9,6),
    longitude DECIMAL(9,6),
    price_per_hour DECIMAL(10,2) NOT NULL,
    dynamic_pricing BOOLEAN DEFAULT FALSE,
    peak_hours JSONB, -- Example: {"start": "17:00", "end": "21:00", "multiplier": 1.5}
    photos JSONB, -- Array of image URLs
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== COURT_SPORTS ===== (Many-to-Many)
CREATE TABLE court_sports (
    court_id INT REFERENCES courts(id) ON DELETE CASCADE,
    sport_id INT REFERENCES sports(id) ON DELETE CASCADE,
    PRIMARY KEY (court_id, sport_id)
);

-- ===== COURT SLOTS =====
CREATE TABLE court_slots (
    id SERIAL PRIMARY KEY,
    court_id INT REFERENCES courts(id) ON DELETE CASCADE,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    is_available BOOLEAN DEFAULT TRUE
);

-- ===== BOOKINGS =====
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    court_id INT REFERENCES courts(id) ON DELETE CASCADE,
    slot_id INT REFERENCES court_slots(id) ON DELETE SET NULL,
    status booking_status DEFAULT 'pending',
    total_price DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== MATCHES =====
CREATE TABLE matches (
    id SERIAL PRIMARY KEY,
    creator_id INT REFERENCES users(id) ON DELETE CASCADE,
    sport_id INT REFERENCES sports(id) ON DELETE CASCADE,
    court_id INT REFERENCES courts(id) ON DELETE CASCADE,
    no_of_players_required INT NOT NULL,
    approx_charge_per_head DECIMAL(10,2),
    status match_status DEFAULT 'open',
    scheduled_time TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== MATCH JOIN REQUESTS =====
CREATE TABLE match_join_requests (
    id SERIAL PRIMARY KEY,
    match_id INT REFERENCES matches(id) ON DELETE CASCADE,
    requester_id INT REFERENCES users(id) ON DELETE CASCADE,
    status join_request_status DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== REVIEWS =====
CREATE TABLE reviews (
    id SERIAL PRIMARY KEY,
    booking_id INT REFERENCES bookings(id) ON DELETE CASCADE,
    reviewer_id INT REFERENCES users(id) ON DELETE CASCADE,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== COMPLAINTS =====
CREATE TABLE complaints (
    id SERIAL PRIMARY KEY,
    complainant_id INT REFERENCES users(id) ON DELETE CASCADE,
    against_user_id INT REFERENCES users(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== ADMIN ACTIONS =====
CREATE TABLE admin_actions (
    id SERIAL PRIMARY KEY,
    admin_id INT REFERENCES users(id) ON DELETE CASCADE,
    target_user_id INT REFERENCES users(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL, -- e.g., 'ban', 'unban', 'approve_owner'
    reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ===== CHATBOT LOGS (Optional for Lex integration) =====
CREATE TABLE chatbot_logs (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    intent VARCHAR(100),
    slots JSONB,
    response TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_courts_location ON courts(location);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_matches_sport ON matches(sport_id);
