import { getDb } from '../data/database.js';

const clone = (value) => (value === undefined || value === null ? null : structuredClone(value));

/**
 * Shared repository primitives. Documents are cloned on the way in and out so
 * callers cannot mutate persistent state accidentally.
 *
 * When MongoDB is introduced, each subclass query method is implemented with a
 * Mongoose model; the method signatures stay the same.
 */
export class BaseRepository {
  constructor(collectionName) {
    this.collectionName = collectionName;
  }

  get table() {
    const db = getDb();
    if (!db[this.collectionName]) {
      throw new Error(`Unknown collection: ${this.collectionName}`);
    }
    return db[this.collectionName];
  }

  async findById(id) {
    return clone(this.table.find((doc) => doc.id === id));
  }

  async findOne(predicate) {
    return clone(this.table.find(predicate));
  }

  async findMany(predicate = () => true) {
    return this.table.filter(predicate).map((doc) => structuredClone(doc));
  }

  async create(document) {
    const record = structuredClone(document);
    this.table.push(record);
    return clone(record);
  }

  async insertMany(documents) {
    const records = documents.map((document) => structuredClone(document));
    this.table.push(...records);
    return records.map((record) => structuredClone(record));
  }

  async updateById(id, patch) {
    const index = this.table.findIndex((doc) => doc.id === id);
    if (index === -1) return null;
    const next = { ...this.table[index], ...structuredClone(patch), id };
    this.table[index] = next;
    return clone(next);
  }

  async deleteById(id) {
    const index = this.table.findIndex((doc) => doc.id === id);
    if (index === -1) return false;
    this.table.splice(index, 1);
    return true;
  }

  async count(predicate = () => true) {
    return this.table.filter(predicate).length;
  }

  async all() {
    return this.table.map((doc) => structuredClone(doc));
  }
}
