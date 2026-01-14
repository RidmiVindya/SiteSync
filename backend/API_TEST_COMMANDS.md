# SiteSync API Test Commands

## Base URL
```
http://localhost:3001
```

## Authentication

### Register User
```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "CONTRACTOR"
  }' \
  -c cookies.txt
```

### Login
```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }' \
  -c cookies.txt
```

### Refresh Token
```bash
curl -X POST http://localhost:3001/auth/refresh \
  -b cookies.txt \
  -c cookies.txt
```

### Logout
```bash
curl -X POST http://localhost:3001/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -b cookies.txt
```

## Projects

### Get All Projects
```bash
curl -X GET http://localhost:3001/projects \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -b cookies.txt
```

### Create Project (CONTRACTOR only)
```bash
curl -X POST http://localhost:3001/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "name": "New Building Project",
    "location": "123 Main St, City",
    "ownerId": "OWNER_USER_ID"
  }'
```

### Get Project by ID
```bash
curl -X GET http://localhost:3001/projects/PROJECT_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Update Project
```bash
curl -X PATCH http://localhost:3001/projects/PROJECT_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "name": "Updated Project Name",
    "status": "IN_PROGRESS"
  }'
```

### Add Project Member
```bash
curl -X POST http://localhost:3001/projects/PROJECT_ID/members \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "userId": "WORKER_USER_ID",
    "trade": "electrician"
  }'
```

### Get Project Members
```bash
curl -X GET http://localhost:3001/projects/PROJECT_ID/members \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Tasks

### Get Tasks for Project
```bash
curl -X GET "http://localhost:3001/projects/PROJECT_ID/tasks?status=TODO&trade=electrician&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Create Task
```bash
curl -X POST http://localhost:3001/projects/PROJECT_ID/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "title": "Install Electrical Wiring",
    "trade": "electrician",
    "description": "Install electrical wiring for the main building",
    "startDate": "2024-01-15",
    "deadline": "2024-01-30"
  }'
```

### Get Task by ID
```bash
curl -X GET http://localhost:3001/projects/PROJECT_ID/tasks/TASK_ID \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Assign Task to Worker
```bash
curl -X POST http://localhost:3001/projects/PROJECT_ID/tasks/TASK_ID/assign \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "workerId": "WORKER_USER_ID",
    "startDate": "2024-01-15",
    "deadline": "2024-01-30"
  }'
```

### Accept Task (WORKER only)
```bash
curl -X POST http://localhost:3001/projects/PROJECT_ID/tasks/TASK_ID/accept \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Reject Task (WORKER only)
```bash
curl -X POST http://localhost:3001/projects/PROJECT_ID/tasks/TASK_ID/reject \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "reason": "Too busy with other tasks"
  }'
```

### Update Task Status
```bash
curl -X PATCH http://localhost:3001/projects/PROJECT_ID/tasks/TASK_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "status": "IN_PROGRESS"
  }'
```

## Materials

### Get Materials for Project
```bash
curl -X GET http://localhost:3001/projects/PROJECT_ID/materials \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Create Material
```bash
curl -X POST http://localhost:3001/projects/PROJECT_ID/materials \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "name": "Cement",
    "unit": "bags"
  }'
```

### Create Material Transaction (IN/OUT)
```bash
curl -X POST http://localhost:3001/projects/PROJECT_ID/materials/tx \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "materialId": "MATERIAL_ID",
    "type": "IN",
    "qty": 100,
    "taskId": "TASK_ID",
    "note": "Received from supplier"
  }'
```

### Get Material Transactions
```bash
curl -X GET "http://localhost:3001/projects/PROJECT_ID/materials/tx?materialId=MATERIAL_ID" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Photos

### Get Upload Signature
```bash
curl -X POST http://localhost:3001/projects/PROJECT_ID/photos/signature \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Save Photo Metadata
```bash
curl -X POST http://localhost:3001/projects/PROJECT_ID/photos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "cloudinaryPublicId": "photo_id",
    "url": "https://res.cloudinary.com/...",
    "taskId": "TASK_ID",
    "caption": "Progress photo"
  }'
```

### Get Project Photos
```bash
curl -X GET http://localhost:3001/projects/PROJECT_ID/photos \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Completion Album
```bash
curl -X GET http://localhost:3001/projects/PROJECT_ID/photos/album \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Get Task Photos
```bash
curl -X GET http://localhost:3001/tasks/TASK_ID/photos \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Notes

1. Replace `YOUR_ACCESS_TOKEN` with the actual access token from login/register response
2. Use `-c cookies.txt` to save cookies and `-b cookies.txt` to use saved cookies
3. Replace `PROJECT_ID`, `TASK_ID`, `MATERIAL_ID`, etc. with actual IDs from your database
4. All authenticated endpoints require the `Authorization: Bearer TOKEN` header
5. Refresh token is stored in HTTP-only cookie and sent automatically with requests
