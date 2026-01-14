# SiteSync - Construction Management App

A scalable full-stack construction management platform built with NestJS backend and Next.js frontend.

## Features

- **Role-Based Access Control**: OWNER, CONTRACTOR, WORKER roles with appropriate permissions
- **Project Management**: Create and manage construction projects
- **Task Assignment**: Assign tasks to workers with accept/reject workflow
- **Materials Inventory**: Track materials with IN/OUT transactions linked to tasks
- **Photo Management**: Upload and manage project photos using Cloudinary
- **Secure Authentication**: JWT access tokens with HTTP-only refresh token cookies

## Tech Stack

### Backend
- NestJS (Node.js framework)
- MongoDB with Mongoose
- JWT authentication
- Cloudinary for image storage
- TypeScript

### Frontend
- Next.js 14+ with App Router
- TypeScript
- Axios for API calls
- React Context for state management

## Project Structure

```
ConstructionApp/
├── backend/          # NestJS API
│   ├── src/
│   │   ├── modules/  # Feature modules (auth, projects, tasks, etc.)
│   │   └── common/   # Shared utilities (guards, decorators, filters)
│   └── package.json
├── frontend/         # Next.js App
│   ├── app/         # App Router pages
│   ├── components/  # React components
│   ├── lib/         # API client and utilities
│   └── types/        # TypeScript types
└── README.md
```

## Setup Instructions

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```env
MONGODB_URI=mongodb://localhost:27017/sitesync
JWT_SECRET=your-secret-key-change-in-production
JWT_REFRESH_SECRET=your-refresh-secret-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
PORT=3001
FRONTEND_URL=http://localhost:3000
```

4. Start MongoDB (if running locally):
```bash
# Make sure MongoDB is running on localhost:27017
```

5. Run the backend:
```bash
npm run start:dev
```

Backend will run on `http://localhost:3001`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-preset
```

4. Run the frontend:
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Logout user

### Projects
- `GET /projects` - Get projects (role-based)
- `POST /projects` - Create project (CONTRACTOR only)
- `GET /projects/:id` - Get project details
- `PATCH /projects/:id` - Update project
- `POST /projects/:id/members` - Add project member
- `GET /projects/:id/members` - Get project members
- `DELETE /projects/:id/members/:userId` - Remove member

### Tasks
- `POST /projects/:projectId/tasks` - Create task
- `GET /projects/:projectId/tasks` - Get tasks (with filters)
- `GET /projects/:projectId/tasks/:id` - Get task details
- `PATCH /projects/:projectId/tasks/:id` - Update task
- `POST /projects/:projectId/tasks/:id/assign` - Assign task to worker
- `POST /projects/:projectId/tasks/:id/accept` - Accept task (WORKER)
- `POST /projects/:projectId/tasks/:id/reject` - Reject task (WORKER)
- `PATCH /projects/:projectId/tasks/:id/status` - Update task status

### Materials
- `POST /projects/:projectId/materials` - Create material
- `GET /projects/:projectId/materials` - Get materials
- `POST /projects/:projectId/materials/tx` - Create transaction (IN/OUT)
- `GET /projects/:projectId/materials/tx` - Get transactions

### Photos
- `POST /projects/:projectId/photos/signature` - Get Cloudinary upload signature
- `POST /projects/:projectId/photos` - Save photo metadata
- `GET /projects/:projectId/photos` - Get project photos
- `GET /projects/:projectId/photos/album` - Get completion album
- `GET /tasks/:taskId/photos` - Get task photos

## User Roles

### OWNER
- View all their projects
- View project timeline and progress photos
- View completion album

### CONTRACTOR
- Create and manage projects
- Add/remove project members
- Create and assign tasks
- Manage materials inventory
- Upload project photos

### WORKER
- View assigned tasks
- Accept/reject task assignments
- Update task status
- View task photos

## Security Features

- HTTP-only refresh token cookies (XSS protection)
- Short-lived access tokens (15 minutes)
- Role-based access control (RBAC)
- Input validation on all endpoints
- CORS configured for frontend origin
- Helmet for security headers
- Rate limiting on auth endpoints

## Database Schema

- **users**: User accounts with roles
- **projects**: Construction projects
- **projectMembers**: Project membership with trade types
- **tasks**: Project tasks with status tracking
- **taskAssignments**: Task assignment history with acceptance status
- **materials**: Material inventory per project
- **materialTransactions**: Material IN/OUT transactions
- **photos**: Photo metadata with Cloudinary references

## Development

### Backend
```bash
cd backend
npm run start:dev    # Development mode with hot reload
npm run build        # Build for production
npm run start:prod   # Run production build
```

### Frontend
```bash
cd frontend
npm run dev          # Development mode
npm run build        # Build for production
npm run start        # Run production build
```

## License

ISC
