const { MongoClient, ObjectId } = require('mongodb');
const uri = 'mongodb+srv://gayo23csaiml_db_user:yogakiran@cluster0.2nbeggd.mongodb.net/health_management?retryWrites=true&w=majority';
const client = new MongoClient(uri);

async function run() {
  try {
    await client.connect();
    const db = client.db('health_management');

    // Insert Facility (match expected schema)
    const facilityRes = await db.collection('health_facilities').insertOne({
      name: 'Test Health Center',
      facilityLevel: 'state',
      parentFacilityId: null,
      stateName: 'Test State',
      districtName: null,
      subdistrictName: null,
      address: '123 Main St',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const facilityId = facilityRes.insertedId;
    console.log('FacilityId:', facilityId);

    // Insert Scheme (with unique schemeCode)
    const schemeRes = await db.collection('health_schemes').insertOne({
      name: 'Test Scheme',
      schemeCode: 'TEST001',
      description: 'Sample health scheme',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const schemeId = schemeRes.insertedId;
    console.log('SchemeId:', schemeId);

    // Insert User
    const userRes = await db.collection('users').insertOne({
      name: 'Test User',
      email: 'testuser@example.com',
      role: 'admin',
      aadhaar: '1234-5678-9012',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const userId = userRes.insertedId;
    console.log('UserId:', userId);

    // Insert Health Data Entry
    await db.collection('health_data_entries').insertOne({
      userId,
      facilityId,
      schemeId,
      reportingMonth: 'November 2025',
      beneficiariesCovered: 123,
      budgetUtilized: 45678,
      remarks: 'Test entry',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log('Sample health data entry inserted!');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.close();
  }
}

run();
