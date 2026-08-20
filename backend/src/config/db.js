const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[MongoDB Connected]: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.warn(`[MongoDB Warning]: Failed to connect to ${process.env.MONGO_URI} (${error.message}). Switching to MongoMemoryServer fallback...`);
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      const conn = await mongoose.connect(mongoUri);
      console.log(`[MongoMemoryServer Connected]: ${conn.connection.host} (In-Memory Database Ready)`);
      return conn;
    } catch (memError) {
      console.error(`[MongoDB Fatal]: Memory server fallback failed: ${memError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
