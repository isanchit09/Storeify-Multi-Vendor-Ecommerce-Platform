import { ROLES, STORE_STATUS, USER_STATUS } from '../constants/domain.js';
import { storeRepository } from '../repositories/store.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { ApiError } from '../utils/ApiError.js';
import { createId, nowIso, uniqueSlug } from '../utils/helpers.js';
import { signAccessToken } from '../utils/jwt.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { toPublicUser } from '../utils/serializers.js';

const buildSession = async (user) => {
  const store = user.role === ROLES.MERCHANT ? await storeRepository.findByOwnerId(user.id) : null;
  return {
    user: toPublicUser(user),
    store,
    token: signAccessToken(user),
  };
};

const registrationStoreSlug = async (name) => {
  // uniqueSlug is synchronous, so resolve the existing slugs before entering its loop.
  const existing = new Set((await storeRepository.all()).map((store) => store.slug));
  return uniqueSlug(name, (candidate) => existing.has(candidate));
};

export const authService = {
  async register(payload) {
    const email = payload.email.toLowerCase().trim();
    if (await userRepository.emailExists(email)) {
      throw ApiError.conflict('An account with this email already exists.');
    }

    const timestamp = nowIso();
    const user = await userRepository.create({
      id: createId('usr'),
      name: payload.name.trim(),
      email,
      passwordHash: await hashPassword(payload.password),
      role: payload.role,
      phone: payload.phone || '',
      avatar: null,
      status: USER_STATUS.ACTIVE,
      lastLoginAt: timestamp,
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    let store = null;
    if (payload.role === ROLES.MERCHANT) {
      try {
        const slug = await registrationStoreSlug(payload.storeName);
        store = await storeRepository.create({
          id: createId('str'),
          ownerId: user.id,
          name: payload.storeName.trim(),
          slug,
          tagline: payload.storeTagline?.trim() || 'A new independent shop on Storeify.',
          description:
            'This store is just getting started. Check back soon for new products and stories.',
          category: payload.storeCategory?.trim() || 'Home & Living',
          email,
          phone: payload.phone || '',
          logo: null,
          banner: null,
          address: { line1: '', city: '', state: '', postalCode: '', country: 'United States' },
          status: STORE_STATUS.ACTIVE,
          rating: 0,
          reviewCount: 0,
          createdAt: timestamp,
          updatedAt: timestamp,
        });
      } catch (error) {
        // Keep the in-memory store consistent if store creation fails.
        await userRepository.deleteById(user.id);
        throw error;
      }
    }

    return {
      user: toPublicUser(user),
      store,
      token: signAccessToken(user),
    };
  },

  async login({ email, password }) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw ApiError.unauthorized('Incorrect email or password.');
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      throw ApiError.unauthorized('Incorrect email or password.');
    }

    if (user.status === USER_STATUS.SUSPENDED) {
      throw ApiError.forbidden('This account has been suspended. Please contact support.');
    }

    const updated = await userRepository.updateById(user.id, { lastLoginAt: nowIso() });
    return buildSession(updated);
  },

  async getSession(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw ApiError.unauthorized('This account no longer exists.');
    const store = user.role === ROLES.MERCHANT ? await storeRepository.findByOwnerId(user.id) : null;
    return { user: toPublicUser(user), store };
  },

  async updateProfile(userId, payload) {
    const user = await userRepository.updateById(userId, {
      name: payload.name.trim(),
      phone: payload.phone || '',
      avatar: payload.avatar || null,
      updatedAt: nowIso(),
    });
    if (!user) throw ApiError.notFound('Account not found.');
    return toPublicUser(user);
  },

  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await userRepository.findById(userId);
    if (!user) throw ApiError.notFound('Account not found.');

    const valid = await verifyPassword(currentPassword, user.passwordHash);
    if (!valid) {
      throw ApiError.badRequest('Your current password is incorrect.', [
        { field: 'currentPassword', message: 'Current password is incorrect' },
      ]);
    }

    await userRepository.updateById(userId, {
      passwordHash: await hashPassword(newPassword),
      updatedAt: nowIso(),
    });
    return { message: 'Password updated successfully.' };
  },
};
