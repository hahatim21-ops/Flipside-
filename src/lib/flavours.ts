export interface Flavour {
  id: string;
  name: string;
  colour: string;
  /** Light tint used for section backgrounds (espresso text stays above 4.5:1). */
  tint: string;
  /** Dark section background for the dark theme. */
  deep: string;
  line: string;
  notes: string[];
}

export const FLAVOURS: Flavour[] = [
  {
    id: 'vanilla',
    name: 'French Vanilla',
    colour: '#EBD9A8',
    tint: '#F6EED8',
    deep: '#231C12',
    line: 'Split Madagascar pods, scraped seeds. Soft, round and very easy to love.',
    notes: ['Vanilla pod', 'Fresh cream', 'Biscuit'],
  },
  {
    id: 'hazelnut',
    name: 'Hazelnut',
    colour: '#A0663C',
    tint: '#EBD7C3',
    deep: '#24150D',
    line: 'Hazelnuts roasted till the skins crack. Nutty, toasty and the café order everyone knows.',
    notes: ['Roasted hazelnut', 'Praline', 'Brown butter'],
  },
  {
    id: 'caramel',
    name: 'Salted Caramel',
    colour: '#D29545',
    tint: '#F3DCBA',
    deep: '#2A190B',
    line: 'Sugar cooked to deep amber, then a pinch of sea salt. Sweet first, then that little kick.',
    notes: ['Burnt sugar', 'Sea salt', 'Toffee'],
  },
  {
    id: 'mocha',
    name: 'Mocha',
    colour: '#5A3A2A',
    tint: '#DDCABD',
    deep: '#1C110B',
    line: 'Dark cocoa whisked into the shot. Chocolatey, rich and grown-up, without being bitter.',
    notes: ['Dark chocolate', 'Cocoa', 'Malt'],
  },
  {
    id: 'irish',
    name: 'Irish Cream',
    colour: '#C9AE8A',
    tint: '#EFE3D2',
    deep: '#221912',
    line: 'Cream, cocoa and a whisper of whiskey aroma. Alcohol-free, all the comfort of a nightcap.',
    notes: ['Sweet cream', 'Oak', 'Cocoa'],
  },
];
