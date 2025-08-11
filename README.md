## 🏏 KhelMitra — Local Sports Booking & Matchmaking Platform

**KhelMitra** is a premium, scalable sports booking and community match platform designed for three user roles:
- **Players** — Book courts, create/join matches, manage bookings.
- **Court Owners** — Manage facilities, slots, pricing, and bookings.
- **Admin** — Verify owners, approve courts, manage complaints, and oversee platform activity.

The system integrates **real-time court availability**, **dynamic pricing**, and **chatbot-driven booking management** using **Amazon Lex + AWS Lambda**.

---

## 📌 Problem Statement
Booking a sports court or finding players for a match is often chaotic:
- Outdated or manual booking systems.
- No easy way to connect with local players.
- Owners struggle with slot management and avoiding double bookings.
- Lack of verification leads to fake or unreliable court listings.

---

## 💡 Our Solution
KhelMitra solves this by creating an **all-in-one platform** for:
1. Players to easily **find or create matches** and book verified courts.
2. Owners to **professionally manage courts, pricing, and bookings**.
3. Admins to **maintain trust** via verification and moderation.

---

## 🚀 Features

### **1. Player**
- Role-based signup & login.
- Search & book courts with **real-time availability**.
- Create matches:
  - Choose sport (Badminton, Cricket, TT, Pickleball)
  - Set required players
  - Location from approved courts
  - Price per head
- Join matches (with creator approval flow).
- Chatbot booking management:
  - Book
  - Reschedule
  - Cancel
- Profile management with booking history & reviews.

---

### **2. Court Owner**
- Onboarding with:
  - GST number
  - Business proof
  - Court details
  - Dynamic pricing
  - Court photos
- Verification required before dashboard access.
- Dashboard with:
  - Total bookings
  - Earnings
  - Active matches
- Slot management:
  - Add/remove slots
  - Mark slots unavailable
  - Prevent double bookings
- Analytics:
  - Bookings over time
  - Sport demand
  - Peak hour usage

---

### **3. Admin**
- Dashboard showing:
  - Total players, owners, and matches
  - Pending owner verifications
- GST verification via government portal/API.
- Court approval for listing.
- Complaint & review moderation.
- Ban/unban players and owners.

---

## 🎯 Why It’s Different
- **Verified courts only** — no scams or fake listings.
- **Dynamic pricing** — peak and off-peak rates.
- **Sports matchmaking** — connect players for games.
- **Chatbot booking** — fast bookings via Amazon Lex.
- **Detailed analytics** for owners & admins.

---

## 📖 Example User Flow
1. **Vraj** wants to play badminton this Sunday.
2. Searches for courts → finds one with ₹200/hour off-peak.
3. Creates a match for 4 players at 9 AM, sets ₹75/head.
4. **Farhaan** sees the match & requests to join.
5. Vraj approves → court auto-blocked for that time.
6. Everyone plays — happy ending. 🎉

---

## 🛠️ Tech Stack

### **Frontend**
- React / Next.js
- TailwindCSS
- Framer Motion (animations)
- Google Maps API / Mapbox
- Recharts (analytics)

### **Backend**
- Node.js (Express.js) / NestJS
- MongoDB / PostgreSQL
- AWS Lambda (Amazon Lex integration)
- AWS S3 (image storage)

### **Chatbot**
- Amazon Lex + AWS Lambda
- Intents: booking, rescheduling, cancellation
- Slots: date, time, sport, location
- Lambda for validation & backend API calls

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
```


| Name             | Role / Responsibility                      | Email                                                             |
| ---------------- | ------------------------------------------ | ----------------------------------------------------------------- |
| Vraj Parmar      | Full Stack Developer  | [vrajparmar.087.ce@gmail.com](mailto:vrajparmar.087.ce@gmail.com) |
| FarhaanAli Vohra | Full Stack Developer  | [farhaanAli.work@gmail.com](mailto:farhaanAli.work@gmail.com)     |
| Dev Parikh       | Full Stack Developer  | [devparikh200479@gmail.com](mailto:devparikh200479@gmail.com)     |

