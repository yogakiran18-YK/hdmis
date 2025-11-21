import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { MongoClient, ObjectId } from 'mongodb';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Load environment variables. Prefer `.env.local` when present for local development,
// otherwise fall back to default `.env` behavior.
try {
  dotenv.config({ path: '.env.local' });
} catch (e) {
  dotenv.config();
}

const app = express();
const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.VITE_MONGODB_URI;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

let mongoClient;
let db;
let mongoConnected = false;

// Initialize MongoDB connection
async function connectDB() {
  if (!MONGODB_URI) {
    console.warn('⚠️  VITE_MONGODB_URI not set. Running without database.');
    console.warn('   Data will not be persisted. Set up MongoDB Atlas and add credentials to .env.local');
    return;
  }
  
  try {
    mongoClient = new MongoClient(MONGODB_URI);
    await mongoClient.connect();
    db = mongoClient.db('health_management');
    mongoConnected = true;
    console.log('✓ Connected to MongoDB Atlas');
    
    // Create collections if they don't exist
    await createCollections();
  } catch (error) {
    console.warn('⚠️  MongoDB connection failed:', error.message);
    console.warn('   Running in demo mode. Data will not be persisted.');
    mongoConnected = false;
    db = null;
  }
}

async function createCollections() {
  const collections = await db.listCollections().toArray();
  const collectionNames = collections.map(c => c.name);
  
  if (!collectionNames.includes('users')) {
    await db.createCollection('users');
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    console.log('✓ Created users collection');
  }
  
  if (!collectionNames.includes('health_facilities')) {
    await db.createCollection('health_facilities');
    console.log('✓ Created health_facilities collection');
  }
  
  if (!collectionNames.includes('health_schemes')) {
    await db.createCollection('health_schemes');
    await db.collection('health_schemes').createIndex({ scheme_code: 1 }, { unique: true });
    console.log('✓ Created health_schemes collection');
  }
  
  if (!collectionNames.includes('health_data_entries')) {
    await db.createCollection('health_data_entries');
    console.log('✓ Created health_data_entries collection');
  }
  
  if (!collectionNames.includes('user_roles')) {
    await db.createCollection('user_roles');
    console.log('✓ Created user_roles collection');
  }

  // Seed basic data for local development: insert missing sample schemes/facilities
  if (!db) return; // Skip seeding if database is not available
  
  try {
    if (process.env.NODE_ENV !== 'production') {
      // Schemes: add any missing sample schemes
      const desiredSchemes = [
        { schemeName: 'Maternal Health Initiative', schemeCode: 'MHI-001', description: 'Support for maternal care', isActive: true },
        { schemeName: 'Child Immunization Program', schemeCode: 'CIP-002', description: 'Routine immunization for children', isActive: true },
        { schemeName: 'Rural Sanitation Scheme', schemeCode: 'RSS-003', description: 'Improve sanitation in rural areas', isActive: true },
        { schemeName: 'Nutrition Support Program', schemeCode: 'NSP-004', description: 'Nutritional support for mothers and children', isActive: true },
        { schemeName: 'Non-Communicable Diseases Screening', schemeCode: 'NCD-005', description: 'Screening for diabetes and hypertension', isActive: true },
        { schemeName: 'School Health Checkup', schemeCode: 'SHC-006', description: 'Annual health checkups in schools', isActive: true },
        { schemeName: 'TB Elimination Campaign', schemeCode: 'TEC-007', description: 'TB diagnosis and treatment program', isActive: true },
        { schemeName: 'Reproductive Health Services', schemeCode: 'RHS-008', description: 'Family planning and reproductive health', isActive: true },
        { schemeName: 'Mental Health Support', schemeCode: 'MHS-009', description: 'Mental health counseling and awareness', isActive: true },
        { schemeName: 'Community Health Worker Training', schemeCode: 'CHWT-010', description: 'Training for ASHA and ANM workers', isActive: true },
        { schemeName: 'Communicable Disease Surveillance', schemeCode: 'CDS-011', description: 'Disease tracking and prevention', isActive: true },
        { schemeName: 'Adolescent Health Program', schemeCode: 'AHP-012', description: 'Health services for adolescents', isActive: true },
        { schemeName: 'Water & Hygiene Program', schemeCode: 'WHP-013', description: 'Clean water and hygiene promotion', isActive: true },
        { schemeName: 'Emergency Medical Services', schemeCode: 'EMS-014', description: 'Ambulance and emergency services', isActive: true },
        { schemeName: 'Elderly Care Program', schemeCode: 'ECP-015', description: 'Healthcare for senior citizens', isActive: true },
      ];

      const existingCodes = await db.collection('health_schemes').distinct('schemeCode');
      const missingSchemes = desiredSchemes.filter(s => !existingCodes.includes(s.schemeCode) && s.schemeCode);
      if (missingSchemes.length > 0) {
        try {
          const now = new Date();
          await db.collection('health_schemes').insertMany(missingSchemes.map(s => ({ ...s, createdAt: now })));
          console.log(`✓ Seeded ${missingSchemes.length} sample health_schemes`);
        } catch (insertErr) {
          if (insertErr.code !== 11000) { // Ignore duplicate key errors
            console.warn('Error seeding schemes:', insertErr.message);
          }
        }
      }

      // Facilities: add any missing sample facilities
      const desiredFacilities = [
        // State A facilities
        { name: 'State Hospital A', facilityLevel: 'State', stateName: 'State A' },
        { name: 'District Health Center B1', facilityLevel: 'District', stateName: 'State A', districtName: 'District B' },
        { name: 'PHC B1-1', facilityLevel: 'Facility', stateName: 'State A', districtName: 'District B', subdistrictName: 'Subdistrict B1' },
        { name: 'PHC B1-2', facilityLevel: 'Facility', stateName: 'State A', districtName: 'District B', subdistrictName: 'Subdistrict B1' },
        { name: 'PHC B2-1', facilityLevel: 'Facility', stateName: 'State A', districtName: 'District B', subdistrictName: 'Subdistrict B2' },
        { name: 'District Health Center C1', facilityLevel: 'District', stateName: 'State A', districtName: 'District C' },
        { name: 'PHC C1-1', facilityLevel: 'Facility', stateName: 'State A', districtName: 'District C', subdistrictName: 'Subdistrict C1' },
        
        // State B facilities
        { name: 'District Hospital D1', facilityLevel: 'District', stateName: 'State B', districtName: 'District D' },
        { name: 'PHC D1-1', facilityLevel: 'Facility', stateName: 'State B', districtName: 'District D', subdistrictName: 'Subdistrict D1' },
        { name: 'PHC D1-2', facilityLevel: 'Facility', stateName: 'State B', districtName: 'District D', subdistrictName: 'Subdistrict D1' },
        { name: 'PHC D2-1', facilityLevel: 'Facility', stateName: 'State B', districtName: 'District D', subdistrictName: 'Subdistrict D2' },
        { name: 'Urban Health Center E', facilityLevel: 'Facility', stateName: 'State B', districtName: 'District E' },
        { name: 'Community Health Post E1', facilityLevel: 'Sub-center', stateName: 'State B', districtName: 'District E', subdistrictName: 'Subdistrict E1' },
        
        // State C facilities
        { name: 'District Hospital F', facilityLevel: 'District', stateName: 'State C', districtName: 'District F' },
        { name: 'PHC F1-1', facilityLevel: 'Facility', stateName: 'State C', districtName: 'District F', subdistrictName: 'Subdistrict F1' },
        { name: 'PHC F1-2', facilityLevel: 'Facility', stateName: 'State C', districtName: 'District F', subdistrictName: 'Subdistrict F1' },
        { name: 'PHC F2-1', facilityLevel: 'Facility', stateName: 'State C', districtName: 'District F', subdistrictName: 'Subdistrict F2' },
        
        // State D facilities
        { name: 'District Hospital G', facilityLevel: 'District', stateName: 'State D', districtName: 'District G' },
        { name: 'Rural Outreach Clinic G1', facilityLevel: 'Sub-center', stateName: 'State D', districtName: 'District G', subdistrictName: 'Subdistrict G1' },
        { name: 'PHC G1-1', facilityLevel: 'Facility', stateName: 'State D', districtName: 'District G', subdistrictName: 'Subdistrict G1' },
        
        // State E facilities
        { name: 'State Medical College H', facilityLevel: 'State', stateName: 'State E' },
        { name: 'District Health Center H1', facilityLevel: 'District', stateName: 'State E', districtName: 'District H' },
        { name: 'PHC H1-1', facilityLevel: 'Facility', stateName: 'State E', districtName: 'District H', subdistrictName: 'Subdistrict H1' },
      ];

      const existingNames = await db.collection('health_facilities').distinct('name');
      const missingFacilities = desiredFacilities.filter(f => !existingNames.includes(f.name));
      if (missingFacilities.length > 0) {
        try {
          const now = new Date();
          await db.collection('health_facilities').insertMany(missingFacilities.map(f => ({ ...f, createdAt: now })));
          console.log(`✓ Seeded ${missingFacilities.length} sample health_facilities`);
        } catch (insertErr) {
          if (insertErr.code !== 11000) { // Ignore duplicate key errors
            console.warn('Error seeding facilities:', insertErr.message);
          }
        }
      }
    }
  } catch (seedErr) {
    console.warn('Failed to seed sample data:', seedErr.message);
  }
}

// Middleware
app.use(cors());
app.use(express.json());

// Authentication middleware
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// ========== Auth Routes ==========
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, fullName, aadhaarLastFour, phone } = req.body;
    
    // Validate input
    if (!email || !password || !fullName || !aadhaarLastFour || !phone) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    if (mongoConnected && db) {
      const existingUser = await db.collection('users').findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: 'Email already exists' });
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);
      const result = await db.collection('users').insertOne({
        email,
        password: hashedPassword,
        fullName,
        aadhaarLastFour,
        phone,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      
      res.json({ id: result.insertedId, message: 'User created successfully' });
    } else {
      // Demo mode: simulate successful signup without database
      const hashedPassword = await bcrypt.hash(password, 10);
      res.json({ 
        id: 'demo_' + Date.now(), 
        message: 'User created successfully (demo mode)',
        email,
        fullName
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    
    if (mongoConnected && db) {
      const user = await db.collection('users').findOne({ email });
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      const token = jwt.sign({ userId: user._id.toString(), email }, JWT_SECRET, { expiresIn: '24h' });
      
      res.json({
        token,
        user: {
          id: user._id.toString(),
          email: user.email,
          fullName: user.fullName,
        },
      });
    } else {
      // Demo mode: allow any login with a demo token
      const token = jwt.sign({ userId: 'demo_user', email }, JWT_SECRET, { expiresIn: '24h' });
      res.json({
        token,
        user: {
          id: 'demo_user',
          email,
          fullName: 'Demo User',
        },
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/auth/me', authenticate, async (req, res) => {
  try {
    if (!mongoConnected || !db) {
      return res.json({
        id: 'demo_user',
        email: 'demo@example.com',
        fullName: 'Demo User',
        roles: ['super_admin'],
      });
    }
    
    const user = await db.collection('users').findOne({ _id: new ObjectId(req.userId) });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Get user roles
    const roles = await db.collection('user_roles').find({ userId: req.userId }).toArray();
    
    res.json({
      id: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      roles: roles.map(r => r.role),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== Facilities Routes ==========
app.get('/api/facilities', async (req, res) => {
  try {
    if (!mongoConnected || !db) {
      // Return demo facilities for testing
      const demoFacilities = [
        { _id: '1', id: '1', name: 'State Hospital A', facilityLevel: 'State', stateName: 'Andhra Pradesh' },
        { _id: '2', id: '2', name: 'District Health Center B1', facilityLevel: 'District', stateName: 'Andhra Pradesh', districtName: 'Anantapur' },
        { _id: '3', id: '3', name: 'PHC B1-1', facilityLevel: 'Facility', stateName: 'Andhra Pradesh', districtName: 'Anantapur', subdistrictName: 'Anantapur' },
        { _id: '4', id: '4', name: 'PHC B1-2', facilityLevel: 'Facility', stateName: 'Andhra Pradesh', districtName: 'Chittoor', subdistrictName: 'Chittoor' },
        { _id: '5', id: '5', name: 'District Hospital D1', facilityLevel: 'District', stateName: 'Karnataka', districtName: 'Bangalore' },
      ];
      return res.json(demoFacilities);
    }
    
    const facilities = await db.collection('health_facilities')
      .find({})
      .sort({ facilityLevel: 1, name: 1 })
      .toArray();
    
    // Convert MongoDB IDs to strings
    const formattedFacilities = facilities.map(f => ({
      ...f,
      id: f._id.toString(),
      parentFacility: f.parentFacilityId ? { name: f.parentFacilityId } : null,
    }));
    
    res.json(formattedFacilities);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/facilities', authenticate, async (req, res) => {
  try {
    // Check if user is super admin
    if (mongoConnected && db) {
      const role = await db.collection('user_roles').findOne({ userId: req.userId, role: 'super_admin' });
      if (!role) {
        return res.status(403).json({ error: 'Only super admins can add facilities' });
      }
    }
    
    if (!mongoConnected || !db) {
      return res.json({ id: 'demo_' + Date.now(), message: 'Facility added successfully (demo mode)' });
    }
    
    const { name, facilityLevel, parentFacilityId, stateName, districtName, subdistrictName, address } = req.body;
    
    const result = await db.collection('health_facilities').insertOne({
      name,
      facilityLevel,
      parentFacilityId: parentFacilityId || null,
      stateName: stateName || null,
      districtName: districtName || null,
      subdistrictName: subdistrictName || null,
      address: address || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    
    res.json({ id: result.insertedId, message: 'Facility added successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/facilities/:id', authenticate, async (req, res) => {
  try {
    if (!mongoConnected || !db) {
      return res.json({ message: 'Facility deleted successfully (demo mode)' });
    }
    
    // Check if user is super admin
    const role = await db.collection('user_roles').findOne({ userId: req.userId, role: 'super_admin' });
    if (!role) {
      return res.status(403).json({ error: 'Only super admins can delete facilities' });
    }
    
    const result = await db.collection('health_facilities').deleteOne({
      _id: new ObjectId(req.params.id),
    });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Facility not found' });
    }
    
    res.json({ message: 'Facility deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== Schemes Routes ==========
app.get('/api/schemes', async (req, res) => {
  try {
    if (!mongoConnected || !db) {
      // Return demo schemes for testing
      const demoSchemes = [
        { _id: '1', id: '1', schemeName: 'Maternal Health Initiative', schemeCode: 'MHI-001', description: 'Support for maternal care', isActive: true },
        { _id: '2', id: '2', schemeName: 'Child Immunization Program', schemeCode: 'CIP-002', description: 'Routine immunization for children', isActive: true },
        { _id: '3', id: '3', schemeName: 'Rural Sanitation Scheme', schemeCode: 'RSS-003', description: 'Improve sanitation in rural areas', isActive: true },
        { _id: '4', id: '4', schemeName: 'Nutrition Support Program', schemeCode: 'NSP-004', description: 'Nutritional support for mothers and children', isActive: true },
        { _id: '5', id: '5', schemeName: 'TB Elimination Campaign', schemeCode: 'TEC-007', description: 'TB diagnosis and treatment program', isActive: true },
      ];
      return res.json(demoSchemes);
    }
    
    const schemes = await db.collection('health_schemes')
      .find({ isActive: true })
      .sort({ schemeName: 1 })
      .toArray();
    
    const formattedSchemes = schemes.map(s => ({
      ...s,
      id: s._id.toString(),
    }));
    
    res.json(formattedSchemes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/schemes', authenticate, async (req, res) => {
  try {
    if (!mongoConnected || !db) {
      return res.json({ id: 'demo_' + Date.now(), message: 'Scheme added successfully (demo mode)' });
    }
    
    // Check if user is super admin
    const role = await db.collection('user_roles').findOne({ userId: req.userId, role: 'super_admin' });
    if (!role) {
      return res.status(403).json({ error: 'Only super admins can add schemes' });
    }
    
    const { schemeName, schemeCode, description, targetBeneficiaries } = req.body;
    
    const result = await db.collection('health_schemes').insertOne({
      schemeName,
      schemeCode,
      description: description || null,
      targetBeneficiaries: targetBeneficiaries || null,
      isActive: true,
      createdAt: new Date(),
    });
    
    res.json({ id: result.insertedId, message: 'Scheme added successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== Data Entries Routes ==========
app.get('/api/data-entries', authenticate, async (req, res) => {
  try {
    if (!mongoConnected || !db) {
      return res.json([]);
    }
    
    // For super admins, get all entries; for regular users, get only their entries
    const isSuperAdmin = await db.collection('user_roles').findOne({ userId: req.userId, role: 'super_admin' });
    const query = isSuperAdmin ? {} : { userId: req.userId };

    const entries = await db.collection('health_data_entries')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    // Enrich entries with facility, scheme, and user names
    const enrichedEntries = await Promise.all(entries.map(async (e) => {
      let facilityName = 'Unknown';
      let districtName = 'Unknown';
      let stateName = 'Unknown';
      let schemeName = 'Unknown';
      let userFullName = 'Unknown';

      try {
        if (e.facilityId) {
          const facility = await db.collection('health_facilities').findOne({ _id: typeof e.facilityId === 'string' ? new ObjectId(e.facilityId) : e.facilityId });
          if (facility) {
            facilityName = facility.name || 'Unknown';
            districtName = facility.districtName || 'Unknown';
            stateName = facility.stateName || 'Unknown';
          }
        }
        if (e.schemeId) {
          const scheme = await db.collection('health_schemes').findOne({ _id: typeof e.schemeId === 'string' ? new ObjectId(e.schemeId) : e.schemeId });
          if (scheme) {
            schemeName = scheme.schemeName || 'Unknown';
          }
        }
        if (e.userId) {
          const user = await db.collection('users').findOne({ _id: typeof e.userId === 'string' ? new ObjectId(e.userId) : e.userId });
          if (user) {
            userFullName = user.fullName || 'Unknown';
          }
        }
      } catch (err) {}
      return {
        ...e,
        facilityName,
        districtName,
        stateName,
        schemeName,
        userFullName,
      };
    }));

    res.json(enrichedEntries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/data-entries', authenticate, async (req, res) => {
  try {
    const { facilityId, schemeId, reportingMonth, beneficiariesCovered, budgetUtilized, remarks } = req.body;
    
    if (!mongoConnected || !db) {
      return res.json({ id: 'demo_' + Date.now(), message: 'Data entry submitted successfully (demo mode)' });
    }
    
    const result = await db.collection('health_data_entries').insertOne({
      userId: req.userId,
      facilityId,
      schemeId,
      reportingMonth,
      beneficiariesCovered: parseInt(beneficiariesCovered),
      budgetUtilized: parseFloat(budgetUtilized),
      remarks: remarks || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    
    res.json({ id: result.insertedId, message: 'Data entry submitted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== Admin Routes ==========
app.post('/api/admin/assign-role', authenticate, async (req, res) => {
  try {
    if (!mongoConnected || !db) {
      return res.json({ id: 'demo_' + Date.now(), message: 'Role assigned successfully (demo mode)' });
    }
    
    // Check if requester is super admin
    const requesterRole = await db.collection('user_roles').findOne({ userId: req.userId, role: 'super_admin' });
    if (!requesterRole) {
      return res.status(403).json({ error: 'Only super admins can assign roles' });
    }
    
    const { targetUserId, role } = req.body;
    
    const result = await db.collection('user_roles').insertOne({
      userId: targetUserId,
      role,
      createdAt: new Date(),
    });
    
    res.json({ id: result.insertedId, message: `Role ${role} assigned successfully` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== Admin: Submissions for Super Admin Dashboard ==========
app.get('/api/admin/submissions', authenticate, async (req, res) => {
  try {
    if (!mongoConnected || !db) {
      // Return demo dashboard data when DB is not connected
      return res.json({
        totalSubmissions: 0,
        perScheme: [],
        perFacility: [],
        recentEntries: [],
      });
    }

    // Check if requester is super admin
    const requesterRole = await db.collection('user_roles').findOne({ userId: req.userId, role: 'super_admin' });
    if (!requesterRole) {
      return res.status(403).json({ error: 'Only super admins can access submissions dashboard' });
    }

    // Fetch all entries (or consider pagination if large)
    const entries = await db.collection('health_data_entries').find({}).sort({ createdAt: -1 }).toArray();

    // Build maps for scheme and facility aggregates
    const schemeMap = new Map();
    const facilityMap = new Map();

    for (const e of entries) {
      const beneficiaries = parseInt(e.beneficiariesCovered || 0) || 0;
      const budget = parseFloat(e.budgetUtilized || 0) || 0;

      // Scheme aggregates
      const sKey = e.schemeId ? (typeof e.schemeId === 'string' ? e.schemeId : e.schemeId.toString()) : 'unknown';
      const sVal = schemeMap.get(sKey) || { schemeId: sKey, count: 0, beneficiaries: 0, budget: 0 };
      sVal.count += 1;
      sVal.beneficiaries += beneficiaries;
      sVal.budget += budget;
      schemeMap.set(sKey, sVal);

      // Facility aggregates
      const fKey = e.facilityId ? (typeof e.facilityId === 'string' ? e.facilityId : e.facilityId.toString()) : 'unknown';
      const fVal = facilityMap.get(fKey) || { facilityId: fKey, count: 0, beneficiaries: 0, budget: 0 };
      fVal.count += 1;
      fVal.beneficiaries += beneficiaries;
      fVal.budget += budget;
      facilityMap.set(fKey, fVal);
    }

    // Resolve scheme and facility names
    const perScheme = [];
    for (const [k, v] of schemeMap.entries()) {
      let schemeName = 'Unknown';
      try {
        if (k !== 'unknown') {
          const scheme = await db.collection('health_schemes').findOne({ _id: new ObjectId(k) });
          if (scheme) schemeName = scheme.schemeName || scheme.schemeName;
        }
      } catch (err) {}
      perScheme.push({ schemeId: v.schemeId, schemeName, count: v.count, beneficiaries: v.beneficiaries, budget: v.budget });
    }

    const perFacility = [];
    for (const [k, v] of facilityMap.entries()) {
      let facilityName = 'Unknown';
      try {
        if (k !== 'unknown') {
          const facility = await db.collection('health_facilities').findOne({ _id: new ObjectId(k) });
          if (facility) facilityName = facility.name || facilityName;
        }
      } catch (err) {}
      perFacility.push({ facilityId: v.facilityId, facilityName, count: v.count, beneficiaries: v.beneficiaries, budget: v.budget });
    }

    // Recent enriched entries (limit 20)
    const recent = entries.slice(0, 20);
    const recentEnriched = await Promise.all(recent.map(async (e) => {
      let facilityName = 'Unknown';
      let schemeName = 'Unknown';
      let userFullName = 'Unknown';
      try {
        if (e.facilityId) {
          const facility = await db.collection('health_facilities').findOne({ _id: typeof e.facilityId === 'string' ? new ObjectId(e.facilityId) : e.facilityId });
          if (facility) facilityName = facility.name || facilityName;
        }
        if (e.schemeId) {
          const scheme = await db.collection('health_schemes').findOne({ _id: typeof e.schemeId === 'string' ? new ObjectId(e.schemeId) : e.schemeId });
          if (scheme) schemeName = scheme.schemeName || schemeName;
        }
        if (e.userId) {
          const user = await db.collection('users').findOne({ _id: typeof e.userId === 'string' ? new ObjectId(e.userId) : e.userId });
          if (user) userFullName = user.fullName || userFullName;
        }
      } catch (err) {}
      return {
        id: e._id.toString(),
        facilityId: e.facilityId,
        facilityName,
        schemeId: e.schemeId,
        schemeName,
        reportingMonth: e.reportingMonth,
        beneficiariesCovered: e.beneficiariesCovered,
        budgetUtilized: e.budgetUtilized,
        remarks: e.remarks,
        createdAt: e.createdAt,
        userFullName,
      };
    }));

    res.json({
      totalSubmissions: entries.length,
      perScheme,
      perFacility,
      recentEntries: recentEnriched,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper: create/demo token for a super admin user (for local testing only)
app.post('/api/admin/demo-token', async (req, res) => {
  try {
    const { email, fullName } = req.body || {};
    if (!email || !fullName) return res.status(400).json({ error: 'email and fullName required' });

    // Ensure user exists when DB connected
    let userId = 'demo_' + Date.now();
    if (mongoConnected && db) {
      let user = await db.collection('users').findOne({ email });
      if (!user) {
        const hashedPassword = await bcrypt.hash('changeme', 10);
        const r = await db.collection('users').insertOne({ email, fullName, password: hashedPassword, createdAt: new Date(), updatedAt: new Date() });
        user = await db.collection('users').findOne({ _id: r.insertedId });
      }
      userId = user._id.toString();

      // Ensure super_admin role exists for this user
      const existingRole = await db.collection('user_roles').findOne({ userId: userId, role: 'super_admin' });
      if (!existingRole) {
        await db.collection('user_roles').insertOne({ userId: userId, role: 'super_admin', createdAt: new Date() });
      }
    }

    const token = jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: userId, email, fullName } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper: generate token from existing userId (for local testing only)
app.post('/api/admin/token-from-user', async (req, res) => {
  try {
    const { userId } = req.body || {};
    if (!userId) return res.status(400).json({ error: 'userId required' });

    // If DB connected, verify user exists and has super_admin role
    if (mongoConnected && db) {
      const user = await db.collection('users').findOne({ _id: new ObjectId(userId) });
      if (!user) return res.status(404).json({ error: 'User not found' });
      const role = await db.collection('user_roles').findOne({ userId: userId, role: 'super_admin' });
      if (!role) return res.status(403).json({ error: 'User is not a super_admin' });
    }

    const token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Initialize and start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`✓ Server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.warn('Error during DB initialization, starting server anyway:', err.message);
  app.listen(PORT, () => {
    console.log(`✓ Server running on http://localhost:${PORT}`);
  });
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoClient?.close();
  process.exit(0);
});
// Add logging for unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Add logging for uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});
