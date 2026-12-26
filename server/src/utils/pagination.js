const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 48;

export const getPagination = (query = {}, { defaultLimit = DEFAULT_LIMIT, maxLimit = MAX_LIMIT } = {}) => {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const requested = Number.parseInt(query.limit, 10) || defaultLimit;
  const limit = Math.min(Math.max(requested, 1), maxLimit);
  return { page, limit };
};

export const paginate = (items, { page, limit, total = items.length }) => {
  const start = (page - 1) * limit;
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  return {
    items: items.slice(start, start + limit),
    meta: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
};
