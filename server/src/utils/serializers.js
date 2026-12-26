/** Removes secrets before a user document leaves the service layer. */
export const toPublicUser = (user) => {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
};

export const toStoreSummary = (store) =>
  store
    ? {
        id: store.id,
        name: store.name,
        slug: store.slug,
        logo: store.logo,
        rating: store.rating,
        status: store.status,
      }
    : null;
