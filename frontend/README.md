# OpsTrack – Incident Management & Resolution Platform

A full-stack MERN application designed to simplify incident reporting, monitoring, prioritization and resolution for IT operations teams.

## Problem Statement

IT teams often struggle to track technical incidents, determine their severity and manage resolution efficiently. OpsTrack provides a centralized platform to streamline incident management and improve operational visibility.

## Key Features

- User registration and login
- JWT-based authentication
- Protected dashboard and REST APIs
- Incident creation, viewing, updating and deletion
- Automatic priority calculation based on impact and urgency
- Incident assignment and status tracking
- Search and filtering
- Dashboard analytics
- MongoDB data persistence
- Input validation and error handling

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Testing | Node.js Test Runner |
| Development Tools | VS Code, Git, CodeZero |

## System Architecture

```text
React Frontend
      ↓
REST API / HTTP Requests
      ↓
Express.js + Node.js
      ↓
Authentication Middleware
      ↓
Controllers and Business Logic
      ↓
Mongoose
      ↓
MongoDB Atlas
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- pnpm
- MongoDB Atlas account

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Configure the environment variables in `.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm run dev
```

### Frontend Setup

Open a separate terminal:

```bash
cd frontend
pnpm install
pnpm dev
```

Open http://localhost:5173 in your browser.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Authenticate user |
| GET | /api/incidents | Retrieve incidents |
| POST | /api/incidents | Create incident |
| GET | /api/incidents/:id | Retrieve incident details |
| PATCH | /api/incidents/:id | Update incident |
| DELETE | /api/incidents/:id | Delete incident |

Incident endpoints require a valid JWT.

## Priority Calculation

| Impact / Urgency | Low | Medium | High |
|---|---|---|---|
| Low | Low | Medium | High |
| Medium | Medium | Medium | High |
| High | High | High | Critical |

## Testing

Run automated tests:

```bash
cd backend
npm test
```

- Total automated tests: 9
- Passed: 9
- Failed: 0
- Priority calculation test success rate: 100%
- Manual CRUD testing: Successful
- Authentication testing: Successful
- Frontend production build: Successful

## CodeZero Usage

CodeZero was used to assist with:

- Backend project scaffolding
- MongoDB integration
- Incident model and REST API development

Detailed documentation is available in [CODEZERO_USAGE.md](CODEZERO_USAGE.md).

## Screenshots

### Login
![Login](screenshots/login.png)

### Registration
![Registration](screenshots/register.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Incident Management
![Incidents](screenshots/incidents.png)

### Report Incident
![Report Incident](screenshots/report-incident.png)

### Activity Test Results
![Test Results](screenshots/activity.png)

## Future Enhancements

- Role-based access control
- Persistent activity and audit logs
- Dynamic team management
- Email notifications
- Expanded automated API testing
- Frontend performance optimization

## Developer

**Akkaladevi Meenakshi**

Final-year B.Tech – Computer Science and Engineering

KL University

Developed as part of the Frigga Cloud Software Developer Intern technical assessment.