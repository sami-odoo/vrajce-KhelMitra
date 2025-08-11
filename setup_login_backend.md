# QuickCourt Login Backend Setup

## 🗄️ Database Setup

### 1. Install the Login Schema

Run these commands to set up the login backend:

```cmd
"C:\Program Files\PostgreSQL\17\bin\psql" -U postgres -d khelmitra -f login_backend_schema.sql
```

### 2. Test the Login Functions

```cmd
"C:\Program Files\PostgreSQL\17\bin\psql" -U postgres -d khelmitra -f test_login_functions.sql
```

## 🔧 Backend API Setup (Node.js/Express)

### 1. Install Dependencies

```bash
npm init -y
npm install express pg cors express-rate-limit cookie-parser bcrypt
npm install --save-dev nodemon
```

### 2. Update package.json

Add these scripts to your `package.json`:

```json
{
  "scripts": {
    "start": "node backend_login_example.js",
    "dev": "nodemon backend_login_example.js"
  }
}
```

### 3. Environment Variables

Create a `.env` file:

```env
NODE_ENV=development
PORT=3001
DB_USER=postgres
DB_HOST=localhost
DB_NAME=khelmitra
DB_PASSWORD=your_password
DB_PORT=5432
JWT_SECRET=your_jwt_secret_key
```

### 4. Start the Server

```bash
npm run dev
```

## 🧪 Testing the API

### 1. Test Login (Vraj Parmar)

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "vraj.parmar@example.com",
    "password": "123456"
  }'
```

### 2. Test Admin Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "khelmitra@odoo.com",
    "password": "123456",
    "role": "admin"
  }'
```

### 3. Test Protected Route

```bash
curl -X GET http://localhost:3001/api/auth/profile \
  -H "Authorization: Bearer YOUR_SESSION_TOKEN"
```

### 4. Test Logout

```bash
curl -X POST http://localhost:3001/api/auth/logout \
  -H "Authorization: Bearer YOUR_SESSION_TOKEN"
```

## 🔐 Available Login Functions

### PostgreSQL Functions

1. **`authenticate_user(email, password, ip, user_agent)`**
   - Validates credentials
   - Creates session token
   - Handles account lockouts
   - Returns user info and session

2. **`validate_session(session_token)`**
   - Validates active session
   - Returns user information
   - Updates last activity

3. **`logout_user(session_token)`**
   - Invalidates session
   - Returns success status

4. **`generate_password_reset_token(email)`**
   - Creates password reset token
   - Returns token and expiry

5. **`reset_password_with_token(token, new_password)`**
   - Resets password using token
   - Invalidates all user sessions

6. **`get_user_profile(user_id)`**
   - Returns complete user profile
   - Includes role-specific data

7. **`user_has_permission(user_id, permission)`**
   - Checks user permissions
   - Role-based access control

## 🛡️ Security Features

### Account Protection
- **Rate limiting**: 5 login attempts per 15 minutes
- **Account lockout**: After 5 failed attempts (30 min lockout)
- **Session expiry**: 24-hour sessions
- **Password hashing**: bcrypt with salt

### Session Management
- **Secure tokens**: Base64 encoded random bytes
- **IP tracking**: Login attempts tracked by IP
- **User agent logging**: Device/browser tracking
- **Automatic cleanup**: Expired sessions removed

### Database Security
- **SQL injection protection**: Parameterized queries
- **Function security**: SECURITY DEFINER functions
- **Audit logging**: All auth events logged
- **Data validation**: Input constraints and checks

## 📊 Database Tables Created

1. **`user_sessions`** - Active user sessions
2. **`password_reset_tokens`** - Password reset tokens
3. **`login_attempts`** - Login attempt history
4. **`account_lockouts`** - Locked accounts
5. **`user_2fa`** - Two-factor authentication (optional)
6. **`email_verification_tokens`** - Email verification

## 🔍 Monitoring Queries

### View Active Sessions
```sql
SELECT * FROM active_user_sessions;
```

### Check Login Attempts
```sql
SELECT email, success, failure_reason, attempted_at 
FROM login_attempts 
ORDER BY attempted_at DESC 
LIMIT 10;
```

### View Account Lockouts
```sql
SELECT email, locked_until, reason 
FROM account_lockouts 
WHERE locked_until > CURRENT_TIMESTAMP;
```

## 🚀 Frontend Integration

### Login Form Handler
```javascript
const handleLogin = async (email, password, role) => {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, role }),
    });

    const data = await response.json();

    if (data.success) {
      // Store user data
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Redirect based on role
      if (data.user.role === 'admin') {
        window.location.href = '/admin-dashboard';
      } else if (data.user.role === 'owner') {
        window.location.href = '/owner-dashboard';
      } else {
        window.location.href = '/';
      }
    } else {
      setError(data.message);
    }
  } catch (error) {
    setError('Login failed. Please try again.');
  }
};
```

## 🧹 Maintenance

### Clean Up Expired Data
```sql
SELECT cleanup_expired_auth_data();
```

### Monitor Database Size
```sql
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## 🎯 Test Users

| Email | Password | Role | Description |
|-------|----------|------|-------------|
| `khelmitra@odoo.com` | `123456` | `admin` | Admin user |
| `vraj.parmar@example.com` | `123456` | `player` | Regular player |
| `raj@sportshub.com` | `123456` | `owner` | Court owner |

Your login backend is now ready! 🚀