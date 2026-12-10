/** Product facts shared by the pack, the shop and the comparison table. */
export const BALL_SPEC = {
  coffeeMl: 30,
  flavourMl: 15,
  /** One ball makes one glass of about 200 ml with milk or water. */
  glassMl: 200,
};
export const BALL_ML = BALL_SPEC.coffeeMl + BALL_SPEC.flavourMl;

export const PACKS = [
  { id: 'six', label: 'Carton of 6', count: 6, price: 349 },
  { id: 'twelve', label: 'Twin pack of 12', count: 12, price: 649 },
  { id: 'twentyfour', label: 'Office box of 24', count: 24, price: 1199 },
] as const;

export type PackId = (typeof PACKS)[number]['id'];

export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN');
export const netQty = (count: number) => `${count * BALL_ML} ml (${count} × ${BALL_ML} ml)`;
export const perGlass = (p: { price: number; count: number }) => Math.round(p.price / p.count);

/** Shelf life of the sealed balls. */
export const BEST_BEFORE = '9 months from packing';
