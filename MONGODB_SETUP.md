# MongoDB Atlas Migration Guide

## Setup Instructions

### 1. Create MongoDB Atlas Cluster

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up or log in
3. Create a new cluster:
   - Choose Free tier (M0)
   - Select your region
   - Click "Create"
4. Wait for cluster to be ready (5-10 minutes)

### 2. Create Database User

1. In Atlas, go to `Database Access`
2. Click "Add New Database User"
3. Enter username and password (save these!)
4. Click "Add User"

### 3. Allow Network Access

1. Go to `Network Access`
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (or add your IP)
4. Confirm

### 4. Get Connection String

1. Click "Connect" button next to your cluster
2. Choose "Connect your application"
3. Select Node.js driver
4. Copy the connection string

### 5. Environment Setup

1. Create `.env.local` file in the project root:
```bash
VITE_MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/health_management?retryWrites=true&w=majority
VITE_API_URL=http://localhost:5000
JWT_SECRET=your-secure-secret-key-here
PORT=5000
```

Replace:
- `username` - Your database user
- `password` - Your database password
- `cluster` - Your cluster name

### 6. Install Dependencies

```bash
npm install
```

### 7. Start the Application

```bash
npm run dev
```

This will start both:
- Frontend on `http://localhost:8080`
- Backend on `http://localhost:5000`

## Architecture

### Frontend (React + Vite)
- Runs on port 8080
- Uses MongoDB client service for API calls
- Communicates with backend via REST API

### Backend (Express + Node.js)
- Runs on port 5000
- Handles authentication (JWT)
- Manages MongoDB operations
- Provides REST API endpoints

## Database Collections

1. **users** - User accounts with hashed passwords
2. **user_roles** - Role assignments (super_admin, state_admin, etc.)
3. **health_facilities** - Health facility hierarchy
4. **health_schemes** - Health schemes/programs
5. **health_data_entries** - Data submissions

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Facilities
- `GET /api/facilities` - List all facilities
- `POST /api/facilities` - Add new facility (super admin only)
- `DELETE /api/facilities/:id` - Delete facility (super admin only)

### Schemes
- `GET /api/schemes` - List active schemes
- `POST /api/schemes` - Add new scheme (super admin only)

### Data Entries
- `GET /api/data-entries` - Get user's entries
- `POST /api/data-entries` - Submit new entry

### Admin
- `POST /api/admin/assign-role` - Assign role to user (super admin only)

## Creating First Super Admin

1. Register an account via the app
2. Get your MongoDB database user ID:
```bash
# In MongoDB Atlas console, go to Database Access and note your username
```
3. Insert role in MongoDB:
```javascript
// Use MongoDB Atlas MongoDB Compass or Console
db.user_roles.insertOne({
  userId: "your-user-id-from-auth",
  role: "super_admin",
  createdAt: new Date()
})
```

## Troubleshooting

### Connection Refused
- Ensure both ports (8080, 5000) are available
- Check MongoDB URI in .env.local
- Verify network access in MongoDB Atlas

### Authentication Errors
- Clear browser localStorage
- Check JWT_SECRET matches between requests
- Verify token expiration

### Database Errors
- Check MongoDB Atlas cluster status
- Verify network access allows your IP
- Ensure user credentials are correct

## Production Deployment

Before deploying:
1. Change `JWT_SECRET` to a strong random value
2. Use environment-specific connections
3. Enable production-mode error handling
4. Set `VITE_API_URL` to your API domain
5. Configure CORS for your domain
