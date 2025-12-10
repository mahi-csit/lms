# LearnHub - Online Learning Management System

A **production-ready** full-stack LMS built with the MERN stack (MongoDB, Express.js, React.js, Node.js).

![LearnHub](https://placehold.co/800x400/6366f1/ffffff?text=LearnHub+LMS)

## 🚀 Features

### User Roles
- **Students** - Browse, enroll, learn, track progress, earn certificates
- **Instructors** - Create courses, upload content, monitor analytics
- **Admins** - Manage users, approve courses, view platform stats

### Core Features
- ✅ JWT Authentication with role-based access
- ✅ Course creation with modules & lessons
- ✅ Video streaming via Cloudinary
- ✅ Progress tracking with visual indicators
- ✅ Quiz system with auto-grading
- ✅ PDF certificate generation
- ✅ Stripe payment integration
- ✅ Discussion forums with real-time updates (Socket.io)
- ✅ Dark mode support
- ✅ Responsive mobile-first design

## 📁 Project Structure

```
bluconn/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── layouts/       # Layout components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API service
│   │   ├── store/         # Zustand stores
│   │   ├── App.jsx        # Main app with routing
│   │   └── main.jsx       # Entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/                 # Node.js Backend
│   ├── src/
│   │   ├── config/        # DB & Cloudinary config
│   │   ├── middleware/    # Auth, validation, errors
│   │   ├── models/        # Mongoose schemas
│   │   ├── routes/        # API routes
│   │   ├── utils/         # Email, certificates
│   │   └── server.js      # Entry point
│   ├── .env.example
│   └── package.json
│
└── README.md
```

## 🛠️ Tech Stack

**Backend:**
- Node.js + Express.js
- MongoDB + Mongoose
- JWT for authentication
- Cloudinary for media
- Stripe for payments
- Socket.io for real-time
- PDFKit for certificates

**Frontend:**
- React 18 + Vite
- Tailwind CSS + DaisyUI
- React Query for caching
- Zustand for state
- React Router v6
- React Player for videos

## ⚙️ Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Cloudinary account
- Stripe account (for payments)

### 1. Clone & Install

```bash
# Clone repository
cd bluconn

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Environment Variables

```bash
# Copy example env file
cd server
cp .env.example .env

# Edit .env with your values:
# - MONGODB_URI
# - JWT_SECRET
# - CLOUDINARY_* credentials
# - STRIPE_* keys
# - EMAIL_* for nodemailer
```

### 3. Seed Database (Optional)

```bash
cd server
npm run seed
```

### 4. Run Development

```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

Visit: **http://localhost:5173**

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/forgot-password` - Request reset
- `PUT /api/auth/reset-password/:token` - Reset password

### Courses
- `GET /api/courses` - List published courses
- `GET /api/courses/:id` - Get course details
- `POST /api/courses` - Create course (Instructor)
- `PUT /api/courses/:id` - Update course
- `POST /api/courses/:id/modules` - Add module
- `POST /api/courses/:id/reviews` - Add review

### Enrollments & Progress
- `POST /api/enrollments/:courseId` - Enroll (free)
- `GET /api/progress/:courseId` - Get progress
- `POST /api/progress/:courseId/complete` - Mark lesson done

### Quizzes
- `GET /api/quizzes/:id` - Get quiz
- `POST /api/quizzes/:id/submit` - Submit answers

### Payments
- `POST /api/payments/create-checkout-session` - Stripe checkout

### Certificates
- `POST /api/certificates/generate/:courseId` - Generate PDF
- `GET /api/certificates/verify/:number` - Verify certificate

## 🎨 Screenshots

> The application features a modern UI with dark mode, progress tracking, video player, and responsive dashboards.

## 🚀 Deployment

### Backend (Render/Railway)
1. Create a new Web Service
2. Connect your repository
3. Set environment variables
4. Deploy

### Frontend (Vercel/Netlify)
1. Connect repository
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Add `VITE_API_URL` env variable

## 📄 License

MIT License - Feel free to use for personal or commercial projects.

---

Built with ❤️ using the MERN Stack
