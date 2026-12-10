export interface Flavour {
  id: string;
  name: string;
  colour: string;
  /** Light tint used for section backgrounds (espresso text stays above 4.5:1). */
  tint: string;
  line: string;
  notes: string[];
}

export const FLAVOURS: Flavour[] = [
  {
    id: 'cardamom',
    name: 'Cardamom',
    colour: '#C9D3A0',
    tint: '#E4EAC9',
    line: 'Green elaichi, cracked fresh. Cool, floral and a little bit like chai time at Ajji’s.',
    notes: ['Green cardamom', 'Cut grass', 'Honeyed finish'],
  },
  {
    id: 'jaggery',
    name: 'Jaggery Caramel',
    colour: '#B9763A',
    tint: '#EBCFAE',
    line: 'Cane jaggery cooked down slow until the whole kitchen smells like toffee.',
    notes: ['Burnt jaggery', 'Toffee', 'Toasted coconut'],
  },
  {
    id: 'orange',
    name: 'Coorg Orange',
    colour: '#E8954A',
    tint: '#F6D3AE',
    line: 'Coorg mandarins grow between the coffee rows. We put the peel in the cup.',
    notes: ['Mandarin peel', 'Bright zest', 'Juicy finish'],
  },
  {
    id: 'vanilla',
    name: 'Vanilla Bean',
    colour: '#EAD9B0',
    tint: '#F5EDD6',
    line: 'Split pods, scraped seeds. Soft, round and very easy to love.',
    notes: ['Vanilla pod', 'Fresh cream', 'Warm spice'],
  },
  {
    id: 'cocoa',
    name: 'Cocoa Nib',
    colour: '#5A3A2A',
    tint: '#DDCABD',
    line: 'Roasted nibs, crushed coarse. Dark, dry and grown-up, without being bitter.',
    notes: ['Roasted nib', 'Dark chocolate', 'Dry finish'],
  },
];
