const { MongoClient } = require('mongodb');
const uri = 'mongodb+srv://gayo23csaiml_db_user:yogakiran@cluster0.2nbeggd.mongodb.net/health_management?retryWrites=true&w=majority';
const client = new MongoClient(uri);

async function run() {
  await client.connect();
  const db = client.db('health_management');
  const result = await db.collection('health_schemes').deleteMany({ scheme_code: null });
  console.log('Deleted schemes with null scheme_code:', result.deletedCount);
  await client.close();
}

run();
