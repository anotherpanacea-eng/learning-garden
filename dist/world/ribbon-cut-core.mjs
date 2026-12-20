// Keep the known measurement separate from the child's drawing.
// One block may be half a span. Apples must stay whole.
export const orders = {
  roll: {whole: 15},
  pip: {first: 8},
  long: {whole: 25},
  apples: {first: 9, second: 6},
};

export function model(order, left, right, size) {
  const apples = Boolean(order.second);
  const count = n => Number.isInteger(n) && n >= 1 && n <= 6;
  if (!count(left) || !count(right) || typeof size !== 'number' || size <= 0 ||
      size > 5 || !Number.isInteger(apples ? size : size * 2)) return null;
  const first = left * size, second = right * size, whole = first + second;
  const share = apples ? left * 2 === right * 3 : left * 3 === right * 2;
  const fits = apples ? first === order.first && second === order.second :
    order.whole ? whole === order.whole : first === order.first;
  return {first, second, whole, fits, share};
}
