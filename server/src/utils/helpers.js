import { randomUUID } from 'node:crypto';

export const createId = (prefix) => `${prefix}_${randomUUID()}`;

export const roundMoney = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

export const nowIso = () => new Date().toISOString();

export const slugify = (value) =>
  String(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);

/**
 * Returns a slug that is not already taken by an existing document.
 */
export const uniqueSlug = (base, isTaken) => {
  const root = slugify(base) || 'store';
  let candidate = root;
  let suffix = 2;
  while (isTaken(candidate)) {
    candidate = `${root}-${suffix}`;
    suffix += 1;
  }
  return candidate;
};
