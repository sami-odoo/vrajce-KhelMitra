# Tournament Registration System Setup

## Overview
This update adds complete tournament registration functionality to the PicklePro application, allowing users to join tournaments with a detailed registration form.

## New Features Added

### 1. Tournament Registration Form
- **File**: `Frontend/src/components/TournamentRegistrationForm.tsx`
- **Features**:
  - Team name input
  - Player 1 details (required): name and phone
  - Player 2 details (optional): name and phone
  - Form validation with error handling
  - Tournament details display
  - Registration summary

### 2. Enhanced Join Tournament Page
- **File**: `Frontend/src/pages/JoinTournament.tsx`
- **Updates**:
  - Modal-based registration form
  - Registration status tracking
  - Improved accessibility with ARIA labels
  - Better user feedback

### 3. Tournament Registrations View
- **File**: `Frontend/src/pages/TournamentRegistrations.tsx`
- **Features**:
  - View all registrations for a tournament
  - Team details with player information
  - Registration statistics
  - Owner/admin access

### 4. Backend API Endpoints
- **New Routes**:
  - `POST /api/tournaments/register` - Register for tournament
  - `GET /api/tournaments/:id/registrations` - Get tournament registrations

### 5. Database Schema
- **New Table**: `tournament_registrations`
- **Columns**:
  - `id` (Primary Key)
  - `tournament_id` (Foreign Key to tournaments)
  - `user_id` (Foreign Key to users)
  - `team_name`
  - `player1_name`, `player1_phone`
  - `player2_name`, `player2_phone` (optional)
  - `registration_date`
  - `created_at`

## Setup Instructions

### 1. Database Setup
Run the following command to create the tournament registrations table:

```bash
cd Backend
node setup_tournament_registrations.js
```

Or manually run the SQL from `Backend/create_tournament_registrations_table.sql`

### 2. Backend Dependencies
All required dependencies are already installed:
- `express` - Web framework
- `jsonwebtoken` - JWT authentication
- `pg` - PostgreSQL client
- `dotenv` - Environment variables

### 3. Frontend Dependencies
No new dependencies required. Uses existing:
- `react` - UI framework
- `react-router-dom` - Routing
- `lucide-react` - Icons

## How It Works

### User Flow
1. **Browse Tournaments**: Users see available tournaments on the Join Tournament page
2. **Click Join**: Opens registration modal with tournament details
3. **Fill Form**: Enter team name and player details
4. **Submit**: Registration is saved to database
5. **Confirmation**: Success message and button state updates

### Authentication
- Users must be logged in to register
- JWT token is sent with registration requests
- Backend validates token and extracts user ID

### Data Validation
- **Frontend**: Real-time form validation with error messages
- **Backend**: Server-side validation for all required fields
- **Database**: Unique constraint prevents duplicate registrations

## API Endpoints

### Register for Tournament
```
POST /api/tournaments/register
Authorization: Bearer <token>
Content-Type: application/json

{
  "tournament_id": "1",
  "team_name": "Team Awesome",
  "player1_name": "John Doe",
  "player1_phone": "+91 98765 43210",
  "player2_name": "Jane Smith",
  "player2_phone": "+91 98765 43211"
}
```

### Get Tournament Registrations
```
GET /api/tournaments/:id/registrations

Response:
{
  "registrations": [
    {
      "id": "1",
      "team_name": "Team Awesome",
      "player1_name": "John Doe",
      "player1_phone": "+91 98765 43210",
      "player2_name": "Jane Smith",
      "player2_phone": "+91 98765 43211",
      "registration_date": "2024-01-15T10:30:00Z",
      "registered_by_name": "John Doe",
      "registered_by_email": "john@example.com"
    }
  ]
}
```

## Testing the Feature

### 1. Start the Application
```bash
# Backend
cd Backend
node app.js

# Frontend
cd Frontend
npm run dev
```

### 2. Test Registration Flow
1. Login as a regular user (not owner)
2. Navigate to "Join Tournament"
3. Click "Join Tournament" on any tournament
4. Fill out the registration form
5. Submit and verify success message

### 3. View Registrations (Optional)
1. Navigate to `/tournament-registrations/:id` to view registrations
2. Or add this route to your navigation for owners

## Files Modified/Created

### Backend Files
- ✅ `controllers/tournamentController.js` - Added registration endpoints
- ✅ `models/tournamentModel.js` - Added registration functions
- ✅ `routes/tournamentRoutes.js` - Added registration routes
- ✅ `create_tournament_registrations_table.sql` - Database schema
- ✅ `setup_tournament_registrations.js` - Setup script

### Frontend Files
- ✅ `components/TournamentRegistrationForm.tsx` - Registration form component
- ✅ `pages/JoinTournament.tsx` - Enhanced with registration modal
- ✅ `pages/TournamentRegistrations.tsx` - View registrations page

## Security Features
- JWT authentication required for registration
- User ID extracted from token (prevents impersonation)
- Unique constraint prevents duplicate registrations
- Input validation on both frontend and backend
- SQL injection protection with parameterized queries

## Error Handling
- Network errors with user-friendly messages
- Form validation with field-specific errors
- Tournament capacity checking
- Duplicate registration prevention
- Authentication requirement enforcement

The tournament registration system is now fully functional and ready for use!