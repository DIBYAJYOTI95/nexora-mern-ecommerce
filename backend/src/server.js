const dotenv = require('dotenv');
dotenv.config();

const app = require('./app');
const connectDB = require('./config/db');
const seedData = require('./seed');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    console.log('Connecting to database...');
    await connectDB();

    console.log('Auto-verifying seed data status...');
    await seedData();

    app.listen(PORT, () => {
      console.log(`====================================================`);
      console.log(`🚀 NEXORA E-Commerce API Server Running on Port ${PORT}`);
      console.log(`🌐 Base URL: http://localhost:${PORT}/api`);
      console.log(`====================================================`);
    });
  } catch (error) {
    console.error('Failed to start NEXORA server:', error);
    process.exit(1);
  }
};

startServer();
