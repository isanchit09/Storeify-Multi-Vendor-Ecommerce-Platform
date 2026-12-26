export const cn = (...values) => values.flat().filter(Boolean).join(' ');

export const fullAddress = (address) => {
  if (!address) return [];
  const cityLine = [address.city, address.state].filter(Boolean).join(', ');
  return [
    address.line1,
    address.line2,
    [cityLine, address.postalCode].filter(Boolean).join(' '),
    address.country,
  ].filter(Boolean);
};

export const humanStatus = (value = '') =>
  value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

export const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'instant' });
