# MongoDB Atlas Integration - Quick Reference

## 🚀 Getting Started (5 minutes)

### 1. MongoDB Atlas Setup
```bash
# Visit https://www.mongodb.com/cloud/atlas
# Create account → Create cluster (Free M0) → Create user → Get connection string
```

### 2. Environment Configuration
```bash
# Copy template
cp .env.example .env.local

# Edit .env.local with your MongoDB credentials:
VITE_MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/health_management?retryWrites=true&w=majority
VITE_API_URL=http://localhost:5000
JWT_SECRET=your-secret-key-here
PORT=5000
```

### 3. Install & Run
```bash
npm install
npm run dev
```

**That's it!** 🎉
- Frontend: http://localhost:8080
- Backend: http://localhost:5000

## 📋 Quick Commands

```bash
# Development
npm run dev           # Starts both frontend & backend

# Production
npm run build         # Build frontend
npm run preview       # Preview production build

# Server only
npm run server        # Backend only (useful for API testing)

# Code quality
npm run lint          # Check code style
```

## 🔐 First Super Admin Setup

1. **Register** via app at http://localhost:8080/auth
2. **Get your user ID** from MongoDB Atlas (Database Users section)
3. **Assign super admin role**:

   Option A - MongoDB Atlas Web Console:
   ```javascript
   db.user_roles.insertOne({
     userId: "your-mongodb-user-id",
     role: "super_admin",
     createdAt: new Date()
   })
   ```

   Option B - MongoDB Compass:
   - Connect to your cluster
   - Go to `health_management.user_roles`
   - Insert document with above JSON

## 📊 API Endpoints Cheat Sheet

### Auth
```
POST /api/auth/signup
POST /api/auth/login
GET  /api/auth/me
```

### Facilities (Super Admin Only)
```
GET    /api/facilities
POST   /api/facilities
DELETE /api/facilities/:id
```

### Schemes (Super Admin Only)
```
GET  /api/schemes
POST /api/schemes
```

### Data Entries
```
GET  /api/data-entries
POST /api/data-entries
```

### Admin
```
POST /api/admin/assign-role
```

**All requests need:** `Authorization: Bearer <token>`

## 🗄️ Database Collections

| Collection | Purpose | Keys |
|-----------|---------|------|
| users | User accounts | _id, email*, password |
| user_roles | Role assignments | userId, role |
| health_facilities | Facility hierarchy | _id, name, facilityLevel |
| health_schemes | Health programs | _id, schemeCode* |
| health_data_entries | Data submissions | userId, facilityId, schemeId |

*unique fields

## 🐛 Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| "Connection refused" | Check MongoDB URI, cluster status |
| "Port already in use" | Change PORT in .env.local |
| "Authentication error" | Verify JWT_SECRET matches |
| "CORS error" | Check VITE_API_URL |
| "Network access" | Allow your IP in MongoDB Atlas |

## 📁 Project Structure

```
project/
├── server.js                 # Express backend
├── src/
│   ├── pages/
│   │   ├── Auth.tsx         # Login/Register
│   │   ├── Index.tsx        # Dashboard
│   │   └── NotFound.tsx     # 404 page
│   ├── components/
│   │   ├── DashboardHeader.tsx
│   │   ├── DataEntryForm.tsx
│   │   ├── FacilityManagement.tsx
│   │   ├── SuperAdminDashboard.tsx
│   │   └── ui/              # UI components
│   ├── integrations/
│   │   └── mongodb/
│   │       └── client.ts    # MongoDB API client
│   └── main.tsx
├── .env.local               # Your configuration
├── package.json             # Dependencies
└── vite.config.ts          # Vite config
```

## 🔄 Development Workflow

1. **Frontend changes** → Automatic hot reload (Vite)
2. **Backend changes** → Automatic reload (nodemon)
3. **Database changes** → Reflect immediately in queries

## 📝 Sample Data

To add sample health schemes:

```javascript
// In MongoDB Atlas MongoDB Compass
db.health_schemes.insertMany([
  {
    schemeName: "Pradhan Mantri Jan Arogya Yojana",
    schemeCode: "PMJAY",
    description: "Health insurance scheme",
    targetBeneficiaries: 100000000,
    isActive: true,
    createdAt: new Date()
  },
  {
    schemeName: "National Health Mission",
    schemeCode: "NHM",
    description: "Healthcare for rural population",
    targetBeneficiaries: 150000000,
    isActive: true,
    createdAt: new Date()
  }
])
```

## 🚢 Deployment Checklist

Before deploying:
- [ ] Change JWT_SECRET to random secure value
- [ ] Set VITE_API_URL to your domain
- [ ] Configure MongoDB IP whitelist
- [ ] Update CORS settings in server.js
- [ ] Test all endpoints
- [ ] Enable MongoDB automatic backups
- [ ] Set up monitoring/alerts

## 📚 Useful Links

- [MongoDB Atlas Documentation](https://docs.mongodb.com/atlas/)
- [Express.js Guide](https://expressjs.com/en/starter/installing.html)
- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)

## 💬 Need Help?

1. Check `MONGODB_SETUP.md` for detailed setup guide
2. Check `MIGRATION_COMPLETE.md` for migration details
3. Review `server.js` for backend implementation
4. Check browser console for client-side errors
5. Check terminal output for server-side errors

---

**Happy coding! 🎯**
