import { BaseRepository } from './base.repository.js';
import { createId, nowIso } from '../utils/helpers.js';

class CartRepository extends BaseRepository {
  constructor() {
    super('carts');
  }

  async findByUserId(userId) {
    return this.findOne((cart) => cart.userId === userId);
  }

  async removeProductEverywhere(productId) {
    for (const cart of this.table) {
      const nextItems = cart.items.filter((item) => item.productId !== productId);
      if (nextItems.length !== cart.items.length) {
        cart.items = nextItems;
        cart.updatedAt = nowIso();
      }
    }
  }

  async upsertForUser(userId, items) {
    const existing = await this.findByUserId(userId);
    const timestamp = nowIso();
    if (!existing) {
      return this.create({
        id: createId('cart'),
        userId,
        items,
        createdAt: timestamp,
        updatedAt: timestamp,
      });
    }
    return this.updateById(existing.id, { items, updatedAt: timestamp });
  }
}

export const cartRepository = new CartRepository();
