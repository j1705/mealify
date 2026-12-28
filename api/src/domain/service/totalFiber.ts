export type FiberTotal = { amount: number | null; itemsWithoutData: number };

export default function totalFiber(amounts: (number | null)[]): FiberTotal {
  const known = amounts.filter((amount) => amount !== null);
  const isUnknown = amounts.length > 0 && known.length === 0;
  return {
    amount: isUnknown ? null : known.reduce((sum, amount) => sum + amount, 0),
    itemsWithoutData: amounts.length - known.length,
  };
}
