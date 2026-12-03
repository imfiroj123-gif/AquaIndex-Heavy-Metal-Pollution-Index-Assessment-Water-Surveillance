const express = require('express');
const mongoose = require('mongoose');
const { connectDB } = require('./src/config/db');
const application = require('./src/app');

const app = express();
let connectionPromise;

const ensureDatabaseConnection = () => {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve();
  }

  if (!connectionPromise) {
    connectionPromise = connectDB().catch((error) => {
      connectionPromise = null;
      throw error;
    });
  }

  return connectionPromise;
};

app.use((req, res, next) => {
  ensureDatabaseConnection()
    .then(() => next())
    .catch((error) => {
      console.error('[MongoDB] Serverless request could not connect:', error.message);
      res.status(503).json({
        success: false,
        message: 'Database connection is unavailable.',
      });
    });
});

app.use(application);

module.exports = app;
