export function matchesProduct(product, query) {
  const term = query.trim().toLowerCase();
  return !term || [
    product.name, product.tamilName, product.sanskritName, product.category,
    product.weight, ...(product.variants || []).map(variant => variant.weight)
  ].some(value => typeof value === 'string' && value.toLowerCase().includes(term));
}
