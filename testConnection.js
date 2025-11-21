import { MongoClient } from 'mongodb';

const uri = "mongodb+srv://gayo23csaiml_db_user:yogakiran@cluster0.2nbeggd.mongodb.net/your_database_name?retryWrites=true&w=majority";

const client = new MongoClient(uri);

async function run() {
    try {
        await client.connect();
        console.log("Connected successfully to MongoDB");
    } catch (err) {
        console.error("Connection failed:", err.message);
    } finally {
        await client.close();
    }
}

run();