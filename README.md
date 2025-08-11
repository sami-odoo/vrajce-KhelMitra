# KhelMitra — Local Sports Booking & Matchmaking Platform

**KhelMitra** is a premium, scalable sports booking and community match platform designed for three user roles:
- **Players** — Book courts, create/join matches, manage bookings.
- **Court Owners** — Manage facilities, slots, pricing, and bookings.
- **Admin** — Verify owners, approve courts, manage complaints, and oversee platform activity.

The system integrates **real-time court availability**, **dynamic pricing**, and **chatbot-driven booking management** using **Amazon Lex + AWS Lambda**.

---

## 🚀 Features

### **1. Player**
- **Registration & Login** with role selection.
- **Create Matches** for supported sports (Badminton, Cricket, Table Tennis, Pickleball).
- **Join Matches** created by others (with creator approval flow).
- **Book Courts** from admin-approved locations.
- **Real-time Availability** with location/map-based search.
- **Chatbot Booking Management** for booking, rescheduling, and cancellation.
- **Profile Page**:
  - Active bookings (with reschedule/cancel).
  - Past bookings (with review option).
  - Cancelled bookings history.

---

### **2. Court Owner**
- **Onboarding & Verification**:
  - Provide GST number, business proof, court details, dynamic pricing, court photos.
  - Access locked until admin approves.
- **Dashboard**:
  - Metrics (total bookings, earnings, active matches).
  - Charts (bookings over time, sport popularity, peak hours).
- **Slot Management**:
  - Add/remove/mark unavailable slots.
  - Prevent double booking.
- **Court Management**:
  - Update details, sports offered, photos, and pricing.

---

### **3. Admin**
- **Dashboard**:
  - Total players, owners, and matches.
  - Pending owner verifications.
- **GST Verification** for court owners via government portal.
- **Complaint & Review Moderation**.
- **Ban/Unban** players or owners.
- **Court Approval** for location listing.

---

## 💡 Technology Stack

### **Frontend**
- React / Next.js
- TailwindCSS for styling
- Framer Motion for animations
- Map integration (Google Maps API / Mapbox)
- Charting (Recharts)

### **Backend**
- Node.js (Express.js) or NestJS
- MongoDB / PostgreSQL (depending on choice)
- AWS Lambda for Amazon Lex integration
- AWS S3 for file & image storage

### **Chatbot**
- **Amazon Lex** with AWS Lambda:
  - Intents for booking, rescheduling, and cancellation.
  - Slots for date, time, sport, court location.
  - Lambda for validation and backend API calls.

---

## 📂 Project Structure
```plaintext
QuickCourt/
│
├── backend/
│   ├── models/          # Mongoose/Prisma models
│   ├── routes/          # API endpoints
│   ├── controllers/     # Business logic
│   ├── middlewares/     # Auth, role checks
│   └── utils/           # Helpers (GST validation, etc.)
│
├── frontend/
│   ├── components/      # UI components
│   ├── pages/           # Role-based pages
│   ├── hooks/           # Custom React hooks
│   └── styles/          # Global styles
│
├── chatbot/
│   ├── lex-intents.json # Amazon Lex configuration
│   └── lambda/          # AWS Lambda functions
│
└── README.md

| Name             | Role / Responsibility                      | Email                                                             |
| ---------------- | ------------------------------------------ | ----------------------------------------------------------------- |
| Vraj Parmar      | Full Stack Developer — Frontend & Backend  | [vrajparmar.087.ce@gmail.com](mailto:vrajparmar.087.ce@gmail.com) |
| FarhaanAli Vohra | Full Stack Developer — Auth & Integrations | [farhaanAli.work@gmail.com](mailto:farhaanAli.work@gmail.com)     |
| Dev Parikh       | Full Stack Developer — DevOps & Backend    | [devparikh200479@gmail.com](mailto:devparikh200479@gmail.com)     |

