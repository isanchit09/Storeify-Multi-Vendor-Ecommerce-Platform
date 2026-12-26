import { buildSeedData } from './seed.js';

/**
 * The development data store.
 *
 * This module is the only place that owns data. Repositories talk to it through a
 * small read/write API, which means the MongoDB/Mongoose implementation can replace
 * this file later without touching controllers or services.
 */
let database = null;

export const getDb = () => {
  if (!database) {
    database = buildSeedData();
  }
  return database;
};

export const resetDb = () => {
  database = buildSeedData();
  return database;
};

export const dbMeta = () => ({ ...getDb().meta });
