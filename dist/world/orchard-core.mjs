// The same price + return = tender relationship as the Library's Market Change.
// At a stall with no tender yet, Pip is the one paying the exact price.
export function offer({price, paid}, coins) {
  const total = coins.reduce((sum, coin) => sum + coin, 0);
  const difference = total - (paid ? paid - price : price);
  const result = !coins.length ? 'empty' : difference < 0 ? 'short' : difference > 0 ? 'over' : 'exact';
  return {total, difference, result};
}
