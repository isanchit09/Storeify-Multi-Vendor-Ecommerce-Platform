import { BaseRepository } from './base.repository.js';

class UserRepository extends BaseRepository {
  constructor() {
    super('users');
  }

  async findByEmail(email) {
    const normalized = String(email || '').toLowerCase().trim();
    return this.findOne((user) => user.email.toLowerCase() === normalized);
  }

  async emailExists(email, exceptUserId = null) {
    const normalized = String(email || '').toLowerCase().trim();
    return Boolean(
      await this.findOne(
        (user) => user.email.toLowerCase() === normalized && user.id !== exceptUserId,
      ),
    );
  }

  async list({ role, status, search } = {}) {
    const term = String(search || '').toLowerCase().trim();
    const users = await this.findMany(
      (user) =>
        (!role || user.role === role) &&
        (!status || user.status === status) &&
        (!term ||
          user.name.toLowerCase().includes(term) ||
          user.email.toLowerCase().includes(term)),
    );
    return users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async countByRole(role) {
    return this.count((user) => user.role === role);
  }

  async countByStatus(status) {
    return this.count((user) => user.status === status);
  }

  async listCreatedSince(isoDate) {
    return this.findMany((user) => new Date(user.createdAt) >= new Date(isoDate));
  }
}

export const userRepository = new UserRepository();
