
const { MongoClient } = require("mongodb");

const url = process.env.MONGODB_URI || "mongodb://localhost:27017";
const client = new MongoClient(url);

let database;

async function connectDB() {

    if (database) {
        return database;
    }

    await client.connect();

    console.log("Connected to MongoDB successfully!");

    database = client.db("campusLostFound");

    // Make sure every user has a unique email
    await database.collection("users").createIndex(
        { email: 1 },
        { unique: true }
    );

    return database;
}

// Close database connection
async function closeDB() {
    await client.close();
    database = null;
}

module.exports = {
    connectDB,
    closeDB
};
