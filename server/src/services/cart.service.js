import {
  FLAT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  PRODUCT_STATUS,
  STORE_STATUS,
  TAX_RATE,
} from '../constants/domain.js';
import { cartRepository } from '../repositories/cart.repository.js';
import { productRepository } from '../repositories/product.repository.js';
import { storeRepository } from '../repositories/store.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { nowIso, roundMoney } from '../utils/helpers.js';

const summarize = (items) => {
  const subtotal = roundMoney(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const shippingEstimate = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const taxEstimate = roundMoney(subtotal * TAX_RATE);
  return {
    itemCount,
    subtotal,
    shippingEstimate,
    taxEstimate,
    totalEstimate: roundMoney(subtotal + shippingEstimate + taxEstimate),
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    freeShippingRemaining: Math.max(0, roundMoney(FREE_SHIPPING_THRESHOLD - subtotal)),
  };
};

export const cartService = {
  async getCart(userId) {
    const cart = await cartRepository.findByUserId(userId);
    const rawItems = cart?.items || [];

    const hydrated = [];
    for (const item of rawItems) {
      const product = await productRepository.findById(item.productId);
      if (!product || product.status === PRODUCT_STATUS.ARCHIVED) continue;
      const store = await storeRepository.findById(product.storeId);
      if (!store || store.status !== STORE_STATUS.ACTIVE) continue;

      hydrated.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        compareAtPrice: product.compareAtPrice,
        image: product.images?.[0] || null,
        stock: product.stock,
        quantity: item.quantity,
        lineTotal: roundMoney(product.price * item.quantity),
        store: {
          id: store.id,
          name: store.name,
          slug: store.slug,
          logo: store.logo,
        },
      });
    }

    const groups = [];
    for (const item of hydrated) {
      let group = groups.find((entry) => entry.store.id === item.store.id);
      if (!group) {
        group = { store: item.store, items: [], subtotal: 0, shippingEstimate: 0 };
        groups.push(group);
      }
      group.items.push(item);
      group.subtotal = roundMoney(group.subtotal + item.lineTotal);
      group.shippingEstimate =
        group.subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
    }

    const baseSummary = summarize(hydrated);
    // Shipping is charged per store at checkout, so the cart estimate sums each
    // store group rather than applying the free-shipping rule to the whole cart.
    const shippingEstimate = roundMoney(
      groups.reduce((sum, group) => sum + group.shippingEstimate, 0),
    );

    return {
      id: cart?.id || null,
      items: hydrated,
      groups,
      summary: {
        ...baseSummary,
        shippingEstimate,
        totalEstimate: roundMoney(baseSummary.subtotal + shippingEstimate + baseSummary.taxEstimate),
      },
      updatedAt: cart?.updatedAt || null,
    };
  },

  async addItem(userId, { productId, quantity = 1 }) {
    const product = await productRepository.findById(productId);
    if (!product || product.status !== PRODUCT_STATUS.ACTIVE) {
      throw ApiError.notFound('This product is not available.');
    }
    const store = await storeRepository.findById(product.storeId);
    if (!store || store.status !== STORE_STATUS.ACTIVE) {
      throw ApiError.badRequest('This store is not accepting orders right now.');
    }
    if (product.stock < 1) {
      throw ApiError.badRequest('This product is out of stock.');
    }

    const cart = await cartRepository.findByUserId(userId);
    const items = cart?.items ? [...cart.items] : [];
    const existing = items.find((item) => item.productId === productId);
    const nextQuantity = (existing?.quantity || 0) + quantity;

    if (nextQuantity > product.stock) {
      throw ApiError.badRequest(`Only ${product.stock} left in stock.`, [
        { field: 'quantity', message: `Only ${product.stock} available` },
      ]);
    }

    if (existing) {
      existing.quantity = nextQuantity;
    } else {
      items.push({ productId, quantity, addedAt: nowIso() });
    }

    await cartRepository.upsertForUser(userId, items);
    return this.getCart(userId);
  },

  async updateItem(userId, productId, quantity) {
    const cart = await cartRepository.findByUserId(userId);
    const items = cart?.items || [];
    const existing = items.find((item) => item.productId === productId);
    if (!existing) throw ApiError.notFound('This item is not in your cart.');

    const product = await productRepository.findById(productId);
    if (!product) throw ApiError.notFound('This product no longer exists.');
    if (quantity > product.stock) {
      throw ApiError.badRequest(`Only ${product.stock} left in stock.`, [
        { field: 'quantity', message: `Only ${product.stock} available` },
      ]);
    }

    existing.quantity = quantity;
    await cartRepository.upsertForUser(
      userId,
      items.map((item) => ({ ...item })),
    );
    return this.getCart(userId);
  },

  async removeItem(userId, productId) {
    const cart = await cartRepository.findByUserId(userId);
    if (!cart) throw ApiError.notFound('Your cart is empty.');
    const items = cart.items.filter((item) => item.productId !== productId);
    if (items.length === cart.items.length) {
      throw ApiError.notFound('This item is not in your cart.');
    }
    await cartRepository.upsertForUser(userId, items);
    return this.getCart(userId);
  },

  async clear(userId) {
    await cartRepository.upsertForUser(userId, []);
    return this.getCart(userId);
  },

  /** Used by checkout to get raw cart lines. */
  async getRawItems(userId) {
    const cart = await cartRepository.findByUserId(userId);
    return cart?.items || [];
  },
};
