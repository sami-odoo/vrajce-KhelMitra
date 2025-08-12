# 🏆 QuickCourt: Complete Sports Booking Platform Setup Guide

## 🌟 **What We're Building: The ULTIMATE Sports Booking Website!**

### **🚀 Core Features Implemented:**
- **OTP Verification System** - Secure email/SMS verification
- **Real-time Updates** - Live court availability and notifications
- **Advanced Booking System** - Smart time slot management
- **Tournament Management** - Complete tournament lifecycle
- **Payment Integration** - Stripe payments for bookings & tournaments
- **File Upload System** - Cloudinary integration for photos
- **Admin Panel** - Complete facility and user management
- **Analytics Dashboard** - Booking trends, earnings, user insights
- **Mobile-First Design** - Responsive and progressive web app

## 🗄️ **Database Setup**

### **1. Run the Complete Schema**
```sql
-- Execute this in your PostgreSQL database (khelomore)
-- File: QuickCourt_Complete_Schema.sql
```

### **2. Environment Configuration**
Copy `Backend/env_config_complete.txt` to `Backend/.env` and update:
- Database credentials
- JWT secret (generate a strong one)
- Cloudinary API keys (already provided)
- Stripe test keys (already provided)
- Google Maps API key (get from Google Cloud Console)

## 🔧 **Backend Setup**

### **1. Install Dependencies**
```bash
cd Backend
npm install
# This will install all packages from package_enhanced.json
```

### **2. Key Dependencies Added:**
- **Security**: `helmet`, `express-rate-limit`, `bcrypt`
- **Real-time**: `socket.io`, `redis`
- **File Handling**: `multer`, `cloudinary`, `sharp`
- **Payments**: `stripe`
- **Validation**: `joi`, `express-validator`
- **Notifications**: `nodemailer`, `twilio`
- **Analytics**: Custom analytics service

### **3. Start the Enhanced Backend**
```bash
npm run dev
# Uses app_enhanced.js with all features
```

## 🎨 **Frontend Setup**

### **1. Install Enhanced Dependencies**
```bash
cd Frontend
npm install
npm install @stripe/stripe-js @stripe/react-stripe-js
npm install react-google-maps-api
npm install socket.io-client
npm install react-hot-toast
npm install @headlessui/react @heroicons/react
npm install recharts
npm install react-datepicker
npm install react-image-crop
```

### **2. Key Frontend Features:**
- **Real-time Updates**: Socket.IO integration
- **Interactive Maps**: Google Maps API
- **Payment Forms**: Stripe Elements
- **Advanced UI**: Headless UI + Heroicons
- **Charts**: Recharts for analytics
- **Date/Time**: React DatePicker
- **Image Handling**: React Image Crop

## 🚀 **Quick Start Commands**

### **Backend:**
```bash
cd Backend
cp env_config_complete.txt .env
# Edit .env with your credentials
npm install
npm run dev
```

### **Frontend:**
```bash
cd Frontend
npm install
npm run dev
```

### **Database:**
```sql
-- In pgAdmin or psql:
-- 1. Create database 'khelomore' if not exists
-- 2. Run QuickCourt_Complete_Schema.sql
-- 3. Verify tables created successfully
```

## 🔐 **Authentication Flow**

### **1. User Registration:**
- User fills registration form
- OTP sent to email/SMS
- User verifies OTP
- Account activated

### **2. User Login:**
- Email/password authentication
- JWT token generation
- Role-based access control

### **3. Facility Owner Registration:**
- User registers as facility owner
- Admin approval required
- Business verification process

## 🏟️ **Core Functionality**

### **For Players:**
- Browse venues and courts
- Book time slots with real-time availability
- Join tournaments with payment
- View booking history
- Rate and review venues
- Real-time notifications

### **For Facility Owners:**
- Manage venues and courts
- Set pricing and availability
- Create tournaments
- View booking analytics
- Manage time slots
- Handle maintenance schedules

### **For Admins:**
- Approve facility registrations
- Manage users and venues
- View platform analytics
- Handle user reports
- System monitoring

## 📱 **Real-time Features**

### **WebSocket Events:**
- Court availability updates
- Tournament notifications
- Booking confirmations
- User online status
- Real-time chat (optional)

### **Live Updates:**
- Instant booking confirmations
- Real-time court status
- Live tournament updates
- Push notifications

## 💳 **Payment Integration**

### **Stripe Features:**
- Court booking payments
- Tournament registration fees
- Secure payment processing
- Payment history tracking
- Refund handling

## 📊 **Analytics & Reporting**

### **Dashboard Metrics:**
- Daily/weekly/monthly bookings
- Revenue analytics
- User engagement
- Popular time slots
- Venue performance

### **Charts & Visualizations:**
- Line charts for trends
- Bar charts for comparisons
- Heatmaps for peak hours
- Doughnut charts for distributions

## 🔒 **Security Features**

### **Enhanced Security:**
- Rate limiting (different for auth/upload/API)
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CSRF protection
- JWT token security
- Password hashing (bcrypt)

### **Role-based Access:**
- Player permissions
- Facility owner permissions
- Admin permissions
- Route protection

## 📁 **File Structure**

```
Backend/
├── app_enhanced.js          # Main application
├── controllers/             # Business logic
├── models/                  # Database models
├── routes/                  # API endpoints
├── middleware/              # Custom middleware
├── services/                # External services
├── utils/                   # Utility functions
└── uploads/                 # File uploads

Frontend/
├── src/
│   ├── components/          # Reusable components
│   ├── pages/               # Page components
│   ├── hooks/               # Custom hooks
│   ├── services/            # API services
│   ├── utils/               # Utility functions
│   └── types/               # TypeScript types
```

## 🎯 **Next Steps**

### **1. Immediate Setup:**
- Run database schema
- Configure environment variables
- Install dependencies
- Start backend and frontend

### **2. Testing:**
- Test user registration with OTP
- Test facility owner registration
- Test court booking system
- Test payment integration

### **3. Customization:**
- Modify UI components
- Add custom sports/venues
- Configure business rules
- Set up email templates

## 🚨 **Important Notes**

### **Environment Variables:**
- Never commit `.env` files
- Use strong JWT secrets
- Secure API keys
- Test in development first

### **Database:**
- Backup before running schema
- Test with sample data
- Monitor performance
- Set up proper indexes

### **Security:**
- Enable HTTPS in production
- Set up proper CORS
- Monitor rate limiting
- Log security events

## 🎉 **You're Ready!**

This is a **PRODUCTION-READY** sports booking platform with:
- ✅ Complete authentication system
- ✅ Real-time updates
- ✅ Payment processing
- ✅ File management
- ✅ Admin panel
- ✅ Analytics dashboard
- ✅ Mobile-responsive design
- ✅ Advanced security features

**Start building the future of sports booking! 🏆**

---

## 📞 **Need Help?**

If you encounter any issues:
1. Check the console logs
2. Verify environment variables
3. Ensure database connectivity
4. Check API endpoints
5. Verify file permissions

**Happy coding! 🚀**
