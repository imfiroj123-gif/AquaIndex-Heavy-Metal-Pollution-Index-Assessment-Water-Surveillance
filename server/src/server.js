
require('dotenv').config();

const http = require('http');
const mongoose = require('mongoose');
const express = require('express');
const path = require('path');

const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 5001;

let server;

// Correct path: root/client/dist
const clientPath = path.join(__dirname, '../../client/dist');

// Serve React production build
app.use(express.static(clientPath));

// React frontend fallback
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(clientPath, 'index.html'));
});

const startServer = async () => {
  try {
    console.log('[System] Initializing Heavy Metal Pollution Assessment System...');
    console.log(`[System] Environment: ${process.env.NODE_ENV || 'development'}`);

    // Connect MongoDB first
    await connectDB();

    // Sync dataset in background
    const { syncToMongo } = require('./services/datasetService');

    syncToMongo().catch((err) => {
      console.warn('[Dataset Sync Warning]', err.message);
    });

    // Start HTTP server only once
    server = http.createServer(app);

    server.listen(PORT, '0.0.0.0', () => {
      console.log('==============================================');
      console.log('   HEAVY METAL POLLUTION ASSESSMENT API');
      console.log(`   Server running on port: ${PORT}`);
      console.log('   Database: CONNECTED');
      console.log('==============================================');
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`[Shutdown] Received ${signal}`);

      if (server) {
        server.close(async () => {
          try {
            await mongoose.connection.close(false);
            console.log('[Shutdown] Database connection closed.');
            process.exit(0);
          } catch (err) {
            console.error('[Shutdown Error]', err.message);
            process.exit(1);
          }
        });
      }
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

    process.on('unhandledRejection', (err) => {
      console.error('[Unhandled Rejection]', err);

      if (server) {
        server.close(() => process.exit(1));
      } else {
        process.exit(1);
      }
    });

  } catch (error) {
    console.error('[Fatal Error] Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
