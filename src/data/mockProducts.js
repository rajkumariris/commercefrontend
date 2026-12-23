export const PRODUCT_CATEGORIES = [
  'Electronics',
  'Home & Kitchen',
  'Fashion & Apparel',
  'Books & Media',
  'Sports & Outdoors',
  'Beauty & Personal Care',
  'Toys & Games',
  'Office Products',
];

export const PRODUCT_CONDITIONS = [
  'New',
  'Renewed / Refurbished',
  'Used - Like New',
  'Used - Good',
];

export const FULFILLMENT_TYPES = [
  { value: 'FBA', label: 'FBA (Fulfilled by Amazora)' },
  { value: 'FBM', label: 'FBM (Fulfilled by Merchant)' },
];

export const SAMPLE_IMAGES = [
  {
    label: 'Wireless Headphones',
    url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Smart Watch',
    url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Running Sneakers',
    url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Espresso Maker',
    url: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Mechanical Keyboard',
    url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
  },
  {
    label: 'Desk Lamp',
    url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80',
  },
];

export const INITIAL_PRODUCTS = [
  {
    id: 'prod-1001',
    sku: 'AMZ-ELC-8421',
    title: 'SoundCore Pro Studio Wireless Noise-Canceling Headphones',
    brand: 'SoundCore',
    category: 'Electronics',
    condition: 'New',
    price: 129.99,
    mrp: 179.99,
    stock: 42,
    fulfillment: 'FBA',
    status: 'Active',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    bullets: [
      'Hybrid Active Noise Cancellation blocks up to 95% of ambient noise',
      '40-hour battery life with USB-C fast charging (5 mins = 4 hours)',
      'Memory foam earcups for all-day studio comfort',
    ],
    description:
      'Engineered for creators and commuters alike, the SoundCore Pro delivers crisp hi-res audio with deep bass and dual-device Bluetooth 5.3 pairing.',
    createdAt: '2026-12-18T10:15:00.000Z',
    updatedAt: '2026-12-20T14:30:00.000Z',
  },
  {
    id: 'prod-1002',
    sku: 'AMZ-ELC-3910',
    title: 'ChronoFit Series 5 AMOLED Smartwatch with GPS & Heart Rate',
    brand: 'ChronoFit',
    category: 'Electronics',
    condition: 'New',
    price: 199.0,
    mrp: 249.0,
    stock: 18,
    fulfillment: 'FBA',
    status: 'Active',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
    bullets: [
      '1.43-inch Always-On AMOLED display with sapphire glass',
      'Built-in dual-band GPS and 100+ workout tracking modes',
      '5ATM water resistance and 10-day typical battery life',
    ],
    description:
      'Track every mile, sleep stage, and recovery metric with precision sensors housed in an anodized aluminum case.',
    createdAt: '2026-12-19T08:00:00.000Z',
    updatedAt: '2026-12-21T09:10:00.000Z',
  },
  {
    id: 'prod-1003',
    sku: 'AMZ-HOM-5502',
    title: 'BaristaCraft 15-Bar Stainless Steel Espresso & Cappuccino Maker',
    brand: 'BaristaCraft',
    category: 'Home & Kitchen',
    condition: 'New',
    price: 249.5,
    mrp: 299.99,
    stock: 4,
    fulfillment: 'FBM',
    status: 'Active',
    imageUrl: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=600&q=80',
    bullets: [
      '15-bar Italian pump extracts rich crema every morning',
      'Swivel steam wand for silky microfoam lattes and cappuccinos',
      'Removable 1.5L BPA-free water tank and cup-warming tray',
    ],
    description:
      'Bring café-quality espresso home with precision PID temperature control and a compact brushed-steel footprint.',
    createdAt: '2026-12-20T12:45:00.000Z',
    updatedAt: '2026-12-22T11:00:00.000Z',
  },
  {
    id: 'prod-1004',
    sku: 'AMZ-FSH-2190',
    title: 'AeroStride Ultralight Mesh Running Shoes — Crimson Edition',
    brand: 'AeroStride',
    category: 'Fashion & Apparel',
    condition: 'New',
    price: 89.95,
    mrp: 119.95,
    stock: 0,
    fulfillment: 'FBA',
    status: 'Active',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
    bullets: [
      'Breathable engineered knit upper keeps feet cool',
      'Responsive nitrogen-infused foam midsole for energy return',
      'High-abrasion carbon rubber outsole for wet and dry grip',
    ],
    description:
      'Designed for daily road mileage and tempo runs, combining featherweight agility with plush heel cushioning.',
    createdAt: '2026-12-15T16:20:00.000Z',
    updatedAt: '2026-12-22T16:20:00.000Z',
  },
  {
    id: 'prod-1005',
    sku: 'AMZ-OFF-7731',
    title: 'KeyForge 75% Hot-Swappable Wireless Mechanical Keyboard',
    brand: 'KeyForge',
    category: 'Office Products',
    condition: 'New',
    price: 109.0,
    mrp: 139.0,
    stock: 27,
    fulfillment: 'FBM',
    status: 'Draft',
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
    bullets: [
      'Tri-mode connectivity: 2.4GHz wireless, Bluetooth 5.1, and USB-C',
      'Gasket-mounted aluminum plate with pre-lubed linear switches',
      'PBT double-shot keycaps compatible with macOS and Windows',
    ],
    description:
      'Compact 84-key mechanical keyboard built for quiet, tactile typing sessions across desktop and tablet setups.',
    createdAt: '2026-12-22T09:30:00.000Z',
    updatedAt: '2026-12-22T09:30:00.000Z',
  },
];
