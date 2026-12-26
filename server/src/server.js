import fs from 'node:fs';
import app from './app.js';
import { env } from './config/env.js';
import { getDb } from './data/database.js';

fs.mkdirSync(env.uploadDir, { recursive: true });

// Builds the seed data (users, stores, products, orders) the first time it is read.
const db = getDb();

const server = app.listen(env.port, () => {
  console.log('');
  console.log(`  Storeify API  ·  http://localhost:${env.port}/api`);
  console.log(`  Environment    ·  ${env.nodeEnv}`);
  console.log(
    `  In-memory data ·  ${db.users.length} users, ${db.stores.length} stores, ${db.products.length} products, ${db.orders.length} orders`,
  );
  console.log('');
});

const shutdown = (signal) => {
  console.log(`\n${signal} received. Closing the API server.`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 8000).unref();
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
