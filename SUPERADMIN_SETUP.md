# Super Admin Setup Guide

## How to Create and Login as Super Admin

### Option 1: Using Supabase Dashboard (Recommended)

1. **Go to your Supabase Project Dashboard**
   - Navigate to https://app.supabase.com
   - Select your project
   - Go to `Authentication` > `Users`

2. **Create a New User**
   - Click "Create a new user"
   - Enter:
     - Email: `admin@health.gov.in`
     - Password: `Admin@12345` (or your preferred password)
   - Click "Create user"
   - Copy the User ID (you'll need this)

3. **Make User a Super Admin**
   - Go to `SQL Editor`
   - Run this query (replace `[USER_ID]` with the actual ID):
   ```sql
   INSERT INTO public.user_roles (user_id, role)
   VALUES ('[USER_ID]', 'super_admin');
   ```

4. **Login to the Application**
   - Open http://localhost:8080/auth
   - Click "Already have an account? Sign in"
   - Enter your email: `admin@health.gov.in`
   - Enter your password: `Admin@12345`
   - Click "Sign In"

### Option 2: Using Application + Manual Database Update

1. **Register an Account**
   - Go to http://localhost:8080/auth
   - Click "Need an account? Register with Aadhaar"
   - Fill in the form:
     - Full Name: Your name
     - Aadhaar Last 4 Digits: Any 4 digits (e.g., `1234`)
     - Phone: 10-digit number (e.g., `9876543210`)
     - Email: `yourname@health.gov.in`
     - Password: Your secure password (min 6 characters)
   - Click "Register"
   - You should see "Registration successful" message

2. **Get Your User ID**
   - In Supabase Dashboard, go to `Authentication` > `Users`
   - Find your newly created user
   - Copy their User ID

3. **Assign Super Admin Role**
   - Go to Supabase `SQL Editor`
   - Run this query:
   ```sql
   INSERT INTO public.user_roles (user_id, role)
   VALUES ('[YOUR_USER_ID]', 'super_admin');
   ```

4. **Login to Application**
   - Go back to http://localhost:8080/auth
   - Sign in with your email and password
   - You should now see the "Facilities" and "Dashboard" tabs

## What You Can Do as Super Admin

Once logged in as a super admin, you'll see three tabs:

1. **Data Entry** - View all data entries from the system
2. **Facilities** - Manage health facilities hierarchy:
   - Add States
   - Add Districts (under States)
   - Add Sub-Districts (under Districts)
   - Add Health Facilities (under Sub-Districts)
   - Delete facilities
   - View facility details and relationships

3. **Dashboard** - View analytics and reports (if implemented)

## Database Schema for Reference

### User Roles Enum
```
'super_admin'
'state_admin'
'district_admin'
'subdistrict_admin'
'facility_user'
```

### Health Facility Levels
```
'state'
'district'
'subdistrict'
'facility'
```

## Troubleshooting

**Q: I registered but don't see the Facilities tab**
- A: You need to be assigned the `super_admin` role. Check step 3 above.

**Q: I get authentication errors**
- A: Make sure your Supabase project is properly configured in your `.env.local` file

**Q: The database query didn't work**
- A: Make sure:
  1. The User ID is correct (copy-paste from the Users list)
  2. You're in the correct Supabase project
  3. Row Level Security (RLS) policies allow the operation

## Quick Test Credentials

If you want a quick test, follow Option 1 and use:
- **Email:** `admin@health.gov.in`
- **Password:** `Admin@12345`
