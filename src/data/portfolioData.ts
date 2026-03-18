const seedRng = (id: string) => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

export function getQuantity(stockId: string): number {
  const base = seedRng(stockId);
  return 10 + (base % 491);
}

export function getAvgCost(stockId: string, currentPrice: number): number {
  const base = seedRng(stockId + "-cost");
  const deviation = ((base % 30) - 15) / 100;
  return +(currentPrice * (1 + deviation)).toFixed(2);
}
