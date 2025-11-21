const { MongoClient } = require('mongodb');
const uri = 'mongodb+srv://gayo23csaiml_db_user:yogakiran@cluster0.2nbeggd.mongodb.net/health_management?retryWrites=true&w=majority';
const client = new MongoClient(uri);

async function run() {
  try {
    await client.connect();
    const db = client.db('health_management');
    const facility = await db.collection('health_facilities').findOne({});
    const scheme = await db.collection('health_schemes').findOne({});
    const user = await db.collection('users').findOne({});
    console.log('Facility:', facility?._id);
    console.log('Scheme:', scheme?._id);
    console.log('User:', user?._id);
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.close();
  }
}

run();