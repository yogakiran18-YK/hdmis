import { MongoClient, ObjectId } from 'mongodb';

const uri = 'mongodb+srv://gayo23csaiml_db_user:yogakiran@cluster0.2nbeggd.mongodb.net/health_management?retryWrites=true&w=majority';
const client = new MongoClient(uri);

async function run() {
  await client.connect();
  const db = client.db('health_management');

  // Replace these with your actual ObjectIds
  const facilityId = new ObjectId('YOUR_FACILITY_OBJECTID');
  const schemeId = new ObjectId('YOUR_SCHEME_OBJECTID');
  const userId = new ObjectId('YOUR_USER_OBJECTID');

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
  await client.close();
}

run();
