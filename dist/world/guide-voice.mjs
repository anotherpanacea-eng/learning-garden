// The guide follows the remaining amounts, not the original recipe.
export function guideCues({code, site, missing}) {
  if (code === 'visit' || code === 'deliver') return [code + '-' + site];
  if (code === 'gather') {
    return ['gather-' + site, ...missing.map(({item, count}) => item + '-' + count)];
  }
  return [code];
}
