# AI Automated Code Reviewer

A production-ready, full-stack AI-powered code review platform with a futuristic UI.

## Tech Stack

- **Frontend**: React.js + Vite + Tailwind CSS + Framer Motion + Monaco Editor
- **Backend**: Node.js + Express.js + Socket.io
- **Database**: MongoDB + Mongoose
- **Auth**: JWT + bcryptjs
- **AI Engine**: Local pattern-based analysis (no paid APIs)

## Features

- 🤖 AI-powered code analysis (bugs, security, performance, style)
- 🔒 JWT authentication with bcrypt password hashing
- 📝 Monaco Editor with syntax highlighting
- 📊 Score system (quality, security, performance, maintainability, readability)
- 📄 PDF report generation
- 📁 File & ZIP upload support
- 🔗 Shareable review links
- 📈 Analytics dashboard with charts
- 🌙 Dark/light mode
- ⚡ Real-time updates via Socket.io
- 📱 Fully responsive

## Supported Languages

JavaScript, TypeScript, Python, Java, C, C++, C#, PHP, Go, Rust, HTML, CSS

## Setup Instructions

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone & Setup

```bash
cd ai-code-reviewer
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and update values:
```bash
copy .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-code-reviewer
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Start backend:
```bash
npm run server
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 4. Access the App

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

## Project Structure

```
ai-code-reviewer/
├── backend/
│   ├── controllers/       # Route controllers
│   ├── middleware/        # Auth, upload middleware
│   ├── models/            # Mongoose schemas
│   ├── routes/            # Express routes
│   ├── services/          # AI analyzer, PDF generator
│   ├── uploads/           # File uploads (auto-created)
│   ├── .env               # Environment variables
│   └── server.js          # Entry point
│
└── frontend/
    ├── src/
    │   ├── components/    # Reusable components
    │   │   ├── common/    # LoadingScreen, ProtectedRoute
    │   │   ├── layout/    # Sidebar, Header, AppLayout
    │   │   └── review/    # ScoreCard, IssuesList, etc.
    │   ├── context/       # AuthContext, ThemeContext
    │   ├── pages/         # All page components
    │   ├── utils/         # API client, helpers
    │   └── App.jsx        # Root component
    ├── tailwind.config.js
    └── vite.config.js
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Reviews
- `POST /api/reviews` - Create review
- `GET /api/reviews` - Get all reviews (paginated)
- `GET /api/reviews/:id` - Get single review
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review
- `POST /api/reviews/upload` - Upload file for review
- `GET /api/reviews/analytics` - Get analytics
- `GET /api/reviews/shared/:token` - Get shared review

### Reports
- `POST /api/reports/generate/:reviewId` - Generate PDF
- `GET /api/reports/download/:reportId` - Download PDF
- `GET /api/reports` - Get all reports
- `DELETE /api/reports/:reportId` - Delete report

### Users
- `GET /api/users/profile` - Get profile
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/preferences` - Update preferences
- `PUT /api/users/password` - Change password
- `DELETE /api/users/account` - Delete account

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 5000 |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/ai-code-reviewer |
| JWT_SECRET | JWT signing secret | (required) |
| JWT_EXPIRE | Token expiry | 7d |
| NODE_ENV | Environment | development |
| CLIENT_URL | Frontend URL | http://localhost:5173 |
| MAX_FILE_SIZE | Max upload size (bytes) | 10485760 |
