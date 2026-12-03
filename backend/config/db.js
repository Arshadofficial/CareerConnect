const mongoose = require('mongoose');

/**
 * Connects to MongoDB using MONGO_URI from backend/.env.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is missing in backend/.env');
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB Atlas connected successfully');
}

module.exports = connectDB;
