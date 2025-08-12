# Database Setup for Tournament Registration

## Quick Setup

To set up the tournament registration functionality, you need to create the `tournament_registrations` table in your PostgreSQL database.

### Option 1: Using the setup script
```bash
cd Backend
node setup_tournament_registrations.js
```

### Option 2: Manual SQL execution
Connect to your PostgreSQL database and run:

```sql
-- Create tournament_registrations table
CREATE TABLE IF NOT EXISTS tournament_registrations (
    id SERIAL PRIMARY KEY,
    tournament_id INTEGER NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    team_name VARCHAR(100) NOT NULL,
    player1_name VARCHAR(100) NOT NULL,
    player1_phone VARCHAR(20) NOT NULL,
    player2_name VARCHAR(100),
    player2_phone VARCHAR(20),
    registration_date TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(tournament_id, user_id) -- Prevent duplicate registrations
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_tournament_registrations_tournament_id ON tournament_registrations(tournament_id);
CREATE INDEX IF NOT EXISTS idx_tournament_registrations_user_id ON tournament_registrations(user_id);
```

### Option 3: Using psql command line
```bash
psql -U postgres -d KheloMore -f Backend/create_tournament_registrations_table.sql
```

## Verification

After running the setup, you can verify the table was created:

```sql
\d tournament_registrations
```

You should see the table structure with all the columns listed above.

## Testing

1. Start your backend server: `cd Backend && node app.js`
2. Start your frontend: `cd Frontend && npm run dev`
3. Login as a regular user
4. Go to "Join Tournament" page
5. Click "Join Tournament" on any tournament
6. Fill out the registration form
7. Submit and verify success

## Owner Features

1. Login as an owner (email containing "owner")
2. Go to Owner Dashboard
3. Click "View Entries" on any tournament
4. See all registered teams and their details

The tournament registration system is now fully functional!