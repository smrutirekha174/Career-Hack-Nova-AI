'use strict';
const mongoose = require('mongoose');

mongoose.set('strictQuery', true);
// Reject queries containing operators in filters built from user input (defence in depth).
mongoose.set('sanitizeFilter', true);

async function connectDatabase(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log('[db] MongoDB connected');
  return mongoose.connection;
}

async function disconnectDatabase() {
  await mongoose.disconnect();
}

module.exports = { connectDatabase, disconnectDatabase };
