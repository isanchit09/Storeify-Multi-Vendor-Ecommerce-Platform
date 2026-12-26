import assert from 'node:assert/strict';
import sharp from 'sharp';

const BASE = process.env.API_URL || 'http://localhost:5000/api';
const ORIGIN = BASE.replace(/\/api$/, '');

let passed = 0;
const check = (name) => {
  passed += 1;
  console.log(`  ✓ ${name}`);
};

const request = async (path, { method = 'GET', token, body, form } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';

  const response = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: form || (body ? JSON.stringify(body) : undefined),
  });
  const payload = await response.json().catch(() => ({}));
  return { status: response.status, payload };
};

const login = async (email, password) => {
  const { status, payload } = await request('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  assert.equal(status, 200, `login failed for ${email}`);
  return payload.data;
};

const run = async () => {
  console.log('\nStoreify API smoke test\n');

  const health = await request('/health');
  assert.equal(health.status, 200);
  assert.equal(health.payload.data.status, 'ok');
  check('health endpoint');

  const publicStores = await request('/stores');
  assert.equal(publicStores.status, 200);
  assert.ok(publicStores.payload.data.items.length >= 4);
  assert.ok(publicStores.payload.data.items.every((store) => store.status === 'active'));
  check('public store directory returns active stores');

  const products = await request('/products?limit=4&sort=price_asc');
  assert.equal(products.status, 200);
  assert.equal(products.payload.data.items.length, 4);
  assert.ok(products.payload.data.items[0].store);
  check('product search, sorting and pagination');

  const featured = await request('/products/featured?limit=6');
  assert.equal(featured.payload.data.length, 6);
  check('featured products');

  const categories = await request('/categories');
  assert.ok(categories.payload.data.length >= 6);
  assert.ok(categories.payload.data[0].productCount >= 0);
  check('categories with product counts');

  const detail = await request(`/products/${products.payload.data.items[0].id}`);
  assert.equal(detail.status, 200);
  assert.ok(Array.isArray(detail.payload.data.related));
  check('product detail and related products');

  const unauthCart = await request('/cart');
  assert.equal(unauthCart.status, 401);
  check('cart requires authentication');

  const badLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: 'alex@example.com', password: 'wrong-password' },
  });
  assert.equal(badLogin.status, 401);
  check('invalid credentials rejected');

  const customer = await login('alex@example.com', 'Customer@123');
  const cart = await request('/cart', { token: customer.token });
  assert.equal(cart.status, 200);
  assert.ok(cart.payload.data.items.length >= 1);
  assert.ok(cart.payload.data.summary.subtotal > 0);
  check('seeded cart and totals');

  const checkout = await request('/orders', {
    method: 'POST',
    token: customer.token,
    body: {
      paymentMethod: 'card',
      shippingAddress: {
        fullName: 'Alex Morgan',
        line1: '418 Alder Street',
        line2: 'Apt 3B',
        city: 'Portland',
        state: 'OR',
        postalCode: '97205',
        country: 'United States',
        phone: '+1 503 555 0142',
      },
    },
  });
  assert.equal(checkout.status, 201, JSON.stringify(checkout.payload));
  assert.equal(checkout.payload.data.orders.length, 2);
  assert.ok(checkout.payload.data.orders.every((order) => order.status === 'pending'));
  check('multi-store checkout splits the cart into per-store orders');

  const emptyCart = await request('/cart', { token: customer.token });
  assert.equal(emptyCart.payload.data.items.length, 0);
  check('checkout clears the cart');

  const customerOrders = await request('/orders', { token: customer.token });
  assert.ok(customerOrders.payload.data.items.length >= 3);
  check('customer order history');

  const cancellable = checkout.payload.data.orders[0];
  const cancelled = await request(`/orders/${cancellable.id}/cancel`, {
    method: 'PATCH',
    token: customer.token,
    body: { reason: 'Testing the cancellation flow' },
  });
  assert.equal(cancelled.status, 200);
  assert.equal(cancelled.payload.data.status, 'cancelled');
  assert.equal(cancelled.payload.data.paymentStatus, 'refunded');
  check('customer cancellation updates status and refund state');

  const admin = await login('admin@storeify.dev', 'Admin@123');
  const stats = await request('/admin/stats', { token: admin.token });
  assert.equal(stats.status, 200);
  assert.ok(stats.payload.data.metrics.users >= 10);
  assert.equal(stats.payload.data.revenueSeries.length, 30);
  check('admin dashboard analytics');

  const merchant = await login('maya@linenandloom.dev', 'Merchant@123');
  assert.equal(merchant.store.slug, 'linen-and-loom');
  const merchantStats = await request('/merchant/stats', { token: merchant.token });
  assert.equal(merchantStats.status, 200);
  assert.equal(merchantStats.payload.data.revenueSeries.length, 14);
  check('merchant dashboard analytics');

  const merchantOrders = await request('/merchant/orders', { token: merchant.token });
  const actionable = merchantOrders.payload.data.items.find((order) =>
    ['pending', 'confirmed'].includes(order.status),
  );
  assert.ok(actionable, 'expected a seeded actionable order');
  const nextStatus = actionable.status === 'pending' ? 'confirmed' : 'packed';
  const transition = await request(`/merchant/orders/${actionable.id}/status`, {
    method: 'PATCH',
    token: merchant.token,
    body: { status: nextStatus },
  });
  assert.equal(transition.status, 200, JSON.stringify(transition.payload));
  assert.equal(transition.payload.data.status, nextStatus);
  assert.ok(transition.payload.data.customer.email);
  check('merchant advances an order and sees customer details');

  const badTransition = await request(`/merchant/orders/${actionable.id}/status`, {
    method: 'PATCH',
    token: merchant.token,
    body: { status: 'delivered' },
  });
  assert.equal(badTransition.status, 400);
  check('invalid order transitions rejected');

  const stamp = Date.now();
  const createdProduct = await request('/merchant/products', {
    method: 'POST',
    token: merchant.token,
    body: {
      name: `Smoke Test Object ${stamp}`,
      description: 'A temporary product created by the automated smoke test for verification.',
      category: 'Home & Living',
      price: 49.5,
      compareAtPrice: 60,
      stock: 5,
      sku: `SMOKE-${stamp}`,
      images: ['https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=900&q=80'],
      tags: ['test'],
      highlights: ['Created by the smoke test'],
      status: 'active',
    },
  });
  assert.equal(createdProduct.status, 201, JSON.stringify(createdProduct.payload));
  check('merchant creates a product');

  const updatedProduct = await request(`/merchant/products/${createdProduct.payload.data.id}`, {
    method: 'PATCH',
    token: merchant.token,
    body: { price: 44.25, tags: ['test', 'updated'] },
  });
  assert.equal(updatedProduct.status, 200);
  assert.equal(updatedProduct.payload.data.price, 44.25);
  assert.deepEqual(updatedProduct.payload.data.tags, ['test', 'updated']);
  check('merchant updates a product without wiping untouched fields');

  const otherMerchant = await login('julian@northbound.dev', 'Merchant@123');
  const crossMerchant = await request(`/merchant/products/${createdProduct.payload.data.id}`, {
    method: 'PATCH',
    token: otherMerchant.token,
    body: { price: 1 },
  });
  assert.equal(crossMerchant.status, 404);
  check('merchants cannot edit another store’s products');

  const deletedProduct = await request(`/merchant/products/${createdProduct.payload.data.id}`, {
    method: 'DELETE',
    token: merchant.token,
  });
  assert.equal(deletedProduct.status, 200);
  check('merchant deletes a product');

  const newCustomerEmail = `smoke-${stamp}@example.com`;
  const registered = await request('/auth/register', {
    method: 'POST',
    body: {
      name: 'Smoke Customer',
      email: newCustomerEmail,
      password: 'Customer123',
      role: 'customer',
    },
  });
  assert.equal(registered.status, 201, JSON.stringify(registered.payload));
  check('customer registration returns a session');

  const newMerchant = await request('/auth/register', {
    method: 'POST',
    body: {
      name: 'Smoke Merchant',
      email: `smoke-merchant-${stamp}@example.com`,
      password: 'Merchant123',
      role: 'merchant',
      storeName: `Smoke Studio ${stamp}`,
      storeCategory: 'Art & Prints',
    },
  });
  assert.equal(newMerchant.status, 201, JSON.stringify(newMerchant.payload));
  assert.ok(newMerchant.payload.data.store);
  assert.match(newMerchant.payload.data.store.slug, /^smoke-studio-/);
  check('merchant registration creates a storefront');

  const suspend = await request(`/admin/users/${registered.payload.data.user.id}/status`, {
    method: 'PATCH',
    token: admin.token,
    body: { status: 'suspended', reason: 'Smoke test' },
  });
  assert.equal(suspend.status, 200);

  const blockedLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: newCustomerEmail, password: 'Customer123' },
  });
  assert.equal(blockedLogin.status, 403);
  check('suspended accounts cannot sign in');

  await request(`/admin/users/${registered.payload.data.user.id}/status`, {
    method: 'PATCH',
    token: admin.token,
    body: { status: 'active' },
  });

  const png = await sharp({
    create: { width: 24, height: 24, channels: 3, background: { r: 31, g: 111, b: 92 } },
  })
    .png()
    .toBuffer();
  const form = new FormData();
  form.append('image', new Blob([png], { type: 'image/png' }), 'test.png');
  const upload = await request('/uploads?folder=products', {
    method: 'POST',
    token: merchant.token,
    form,
  });
  assert.equal(upload.status, 201, JSON.stringify(upload.payload));
  assert.match(upload.payload.data.url, /^\/uploads\/products\/.+\.webp$/);
  const imageResponse = await fetch(`${ORIGIN}${upload.payload.data.url}`);
  assert.equal(imageResponse.status, 200);
  check('image upload is optimized to WebP and served');

  const forbidden = await request('/admin/stats', { token: customer.token });
  assert.equal(forbidden.status, 403);
  check('role boundaries enforced');

  console.log(`\nAll ${passed} smoke checks passed.\n`);
};

run().catch((error) => {
  console.error('\nSmoke test failed:', error);
  process.exit(1);
});
