import { BaseRepository } from './base.repository.js';

class OrderRepository extends BaseRepository {
  constructor() {
    super('orders');
  }

  async list({ customerId, storeId, status, search, from, to } = {}) {
    const term = String(search || '').toLowerCase().trim();
    const fromTime = from ? new Date(from).getTime() : null;
    const toTime = to ? new Date(to).getTime() : null;

    const orders = await this.findMany((order) => {
      if (customerId && order.customerId !== customerId) return false;
      if (storeId && order.storeId !== storeId) return false;
      if (status && order.status !== status) return false;

      const placedTime = new Date(order.placedAt).getTime();
      if (fromTime !== null && placedTime < fromTime) return false;
      if (toTime !== null && placedTime > toTime) return false;

      if (!term) return true;
      return (
        order.orderNumber.toLowerCase().includes(term) ||
        order.storeName.toLowerCase().includes(term) ||
        order.items.some((item) => item.name.toLowerCase().includes(term))
      );
    });

    return orders.sort((a, b) => new Date(b.placedAt) - new Date(a.placedAt));
  }

  async findByCustomer(customerId) {
    return this.list({ customerId });
  }

  async findByStore(storeId) {
    return this.list({ storeId });
  }

  async listForStats({ storeId, customerId, since } = {}) {
    return this.findMany((order) => {
      if (storeId && order.storeId !== storeId) return false;
      if (customerId && order.customerId !== customerId) return false;
      if (since && new Date(order.placedAt) < new Date(since)) return false;
      return true;
    });
  }
}

export const orderRepository = new OrderRepository();
