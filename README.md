# Career Connect – Online Job Portal System (MERN Stack)

A simple, beginner-friendly **MERN (MongoDB, Express, React, Node.js)** job portal connecting job seekers (including first-time job seekers), employers, and administrators.

## Features by Role

- **Job Seeker (`seeker`)**:
  - Register / login and manage profile (skills, education, experience, bio)
  - Search and filter job vacancies by keyword, location, job type, and experience level
  - Apply for open vacancies with a cover note and optional resume link
  - Track application status (`Pending`, `Reviewed`, `Accepted`, `Rejected`)
- **Employer (`employer`)**:
  - Register / login and manage company profile
  - Publish job advertisements
  - Open, close, or delete posted jobs
  - Review applicants and update their application status
- **Administrator (`admin`)**:
  - View system statistics (users, jobs, applications)
  - Activate/deactivate or delete users
  - Monitor and remove job listings

## Project Structure

```text
career-connect/
├── backend/
│   ├── config/db.js          # MongoDB connection (+ automatic in-memory fallback)
│   ├── middleware/auth.js    # JWT authentication & role check
│   ├── models/               # Mongoose schemas (User, Job, Application)
│   ├── routes/               # Express API routes (auth, jobs, applications, admin)
│   ├── seed.js               # Sample demo accounts & entry-level jobs
│   └── server.js             # Express entry point
└── frontend/
    ├── src/pages/            # Home, Login, Register, Profile, Dashboards
    ├── src/components/       # Navbar
    ├── src/api.js            # Axios instance with JWT token header
    └── vite.config.js        # Proxies /api to http://localhost:5000
```

## How to Run Locally

### 1. Start the Backend
```bash
cd backend
npm install
npm start
```
> **MongoDB Note:** Set your `MONGO_URI` in `backend/.env` (for MongoDB Atlas or local MongoDB). On first startup, `seed.js` automatically adds sample users and jobs if the database is empty.

### 2. Start the Frontend (in a new terminal)
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Demo Accounts (Password: `123456`)
- **Job Seeker:** `seeker@careerconnect.com`
- **Employer:** `employer@careerconnect.com`
- **Admin:** `admin@careerconnect.com`
