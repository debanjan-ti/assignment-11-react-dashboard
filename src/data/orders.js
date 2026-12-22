export const CATEGORIES = [
  'Electronics',
  'Apparel',
  'Home & Kitchen',
  'Books',
  'Accessories',
];

export const ORDER_STATUSES = [
  'Completed',
  'Processing',
  'Pending',
  'Cancelled',
];

export const STATUS_COLORS = {
  Completed: '#16a34a',
  Processing: '#2563eb',
  Pending: '#d97706',
  Cancelled: '#dc2626',
};

// High-contrast chip text colors passing WCAG AA in both light & dark modes
export const STATUS_TEXT_COLORS = {
  light: {
    Completed: '#15803d',
    Processing: '#1d4ed8',
    Pending: '#b45309',
    Cancelled: '#b91c1c',
  },
  dark: {
    Completed: '#4ade80',
    Processing: '#60a5fa',
    Pending: '#fbbf24',
    Cancelled: '#f87171',
  },
};

const CUSTOMERS = [
  'Aarav Sharma', 'Ananya Roy', 'Rohan Kulkarni', 'Priya Nair',
  'Vikram Das', 'Sneha Mukherjee', 'Karan Mehta', 'Ishita Banerjee',
  'Siddharth Iyer', 'Neha Verma', 'Arjun Chatterjee', 'Pooja Menon',
  'Devansh Gupta', 'Ritika Sen', 'Aditya Joshi', 'Tanvi Deshmukh',
  'Manav Kapoor', 'Srijani Bose', 'Nikhil Rao', 'Meera Pillai',
];

const PRODUCTS_BY_CATEGORY = {
  Electronics: [
    ['Wireless Earbuds', 2499],
    ['Mechanical Keyboard', 3899],
    ['24" IPS Monitor', 11490],
    ['Portable SSD 1TB', 6799],
  ],
  Apparel: [
    ['Cotton Linen Shirt', 1499],
    ['Slim Chino Trousers', 1999],
    ['Lightweight Jacket', 3299],
    ['Running Sneakers', 2899],
  ],
  'Home & Kitchen': [
    ['Electric Kettle 1.5L', 1299],
    ['Cast Iron Skillet', 1899],
    ['Ceramic Dinner Set', 2799],
    ['French Press Maker', 1099],
  ],
  Books: [
    ['System Design Primer', 699],
    ['Modern JavaScript Handbook', 549],
    ['Clean Code Edition', 899],
    ['Indian History Box Set', 1249],
  ],
  Accessories: [
    ['Leather Card Wallet', 899],
    ['Canvas Laptop Sleeve', 1199],
    ['Polarized Sunglasses', 1699],
    ['Minimalist Watch Strap', 749],
  ],
};

function dateDaysAgo(days) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

// Deterministic realistic order dataset spanning the last 90 days
export function generateOrders() {
  const statusPattern = [
    'Completed', 'Completed', 'Completed', 'Processing',
    'Pending', 'Completed', 'Cancelled', 'Processing',
    'Completed', 'Pending', 'Completed', 'Completed',
  ];

  const dayOffsets = [
    0, 1, 1, 2, 3, 4, 5, 6, 7, 9, 10, 12,
    13, 15, 16, 18, 20, 21, 23, 25, 27, 29, 31, 34,
    36, 39, 41, 43, 46, 48, 51, 53, 55, 58, 60, 62,
    65, 67, 70, 72, 75, 77, 80, 82, 84, 86, 88, 89,
  ];

  return dayOffsets.map((daysAgo, index) => {
    const category = CATEGORIES[(index * 3 + Math.floor(index / 2)) % CATEGORIES.length];
    const catalog = PRODUCTS_BY_CATEGORY[category];
    const [product, unitPrice] = catalog[(index * 7) % catalog.length];
    const quantity = (index % 3) + 1;
    const customer = CUSTOMERS[(index * 5 + 3) % CUSTOMERS.length];
    const status = statusPattern[index % statusPattern.length];
    const amount = unitPrice * quantity;

    return {
      id: `ORD-${2401 + index}`,
      date: dateDaysAgo(daysAgo),
      customer,
      product,
      category,
      quantity,
      amount,
      status,
    };
  });
}

export function getDatePresetBounds(preset) {
  const end = dateDaysAgo(0);
  if (preset === '7d') return { from: dateDaysAgo(6), to: end };
  if (preset === '30d') return { from: dateDaysAgo(29), to: end };
  if (preset === '90d') return { from: dateDaysAgo(89), to: end };
  return { from: '', to: '' };
}
