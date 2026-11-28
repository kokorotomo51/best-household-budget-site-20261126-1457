// The Okafor household's November 2026 figures. Every number on the site
// comes from these tables, so the dashboard, the budgets and the planner
// always agree with each other.

export const HOUSEHOLD = {
  name: 'The Okafor Household',
  members: 'Maya & Daniel, plus two kids',
  month: 'November 2026',
  monthShort: 'Nov 2026',
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#1d4a38' },
  { id: 'groceries', label: 'Groceries', color: '#2e7d5b' },
  { id: 'utilities', label: 'Utilities', color: '#4a90a4' },
  { id: 'transport', label: 'Transport', color: '#8a6d3b' },
  { id: 'dining', label: 'Dining out', color: '#c05621' },
  { id: 'health', label: 'Health', color: '#7c5cbf' },
  { id: 'kids', label: 'Kids & school', color: '#b83a5e' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#5b7fa6' },
  { id: 'fun', label: 'Fun & leisure', color: '#d97706' },
  { id: 'savings', label: 'Savings', color: '#3f6212' },
];

export const BUDGET_CAPS = {
  housing: 1650,
  groceries: 720,
  utilities: 230,
  transport: 380,
  dining: 240,
  health: 210,
  kids: 320,
  subscriptions: 68,
  fun: 180,
  savings: 900,
};

export const TRANSACTIONS = [
  { date: '2026-11-01', label: 'Salary — Maya', category: 'income', amount: 3900.0, note: 'Monthly pay, Riverside Clinic' },
  { date: '2026-11-01', label: 'Rent — Maple Court flat', category: 'housing', amount: -1650.0, note: 'Monthly rent, due on the 1st' },
  { date: '2026-11-02', label: 'GreenMart weekly shop', category: 'groceries', amount: -142.6, note: 'Fruit, vegetables, pantry staples' },
  { date: '2026-11-03', label: 'City Power bill', category: 'utilities', amount: -118.4, note: 'October electricity' },
  { date: '2026-11-04', label: 'Fuel — PetroPoint', category: 'transport', amount: -52.0, note: 'Full tank, family car' },
  { date: '2026-11-06', label: 'GreenMart top-up', category: 'groceries', amount: -86.25, note: 'Milk, bread, eggs, snacks' },
  { date: '2026-11-07', label: 'Salary — Daniel', category: 'income', amount: 2950.0, note: 'Monthly pay, Northwind Studio' },
  { date: '2026-11-08', label: 'Noodle House dinner', category: 'dining', amount: -64.8, note: 'Dinner out, family of four' },
  { date: '2026-11-10', label: 'Metro monthly pass', category: 'transport', amount: -98.0, note: 'Daniel’s commuter pass' },
  { date: '2026-11-12', label: 'GreenMart weekly shop', category: 'groceries', amount: -158.9, note: 'Weekly shop plus cleaning supplies' },
  { date: '2026-11-13', label: 'Pharmacy — MediCare', category: 'health', amount: -42.3, note: 'Prescriptions and vitamins' },
  { date: '2026-11-15', label: 'Streaming bundle', category: 'subscriptions', amount: -27.98, note: 'StreamBox video + MusicBox audio' },
  { date: '2026-11-17', label: 'School supplies — BrightKids', category: 'kids', amount: -74.5, note: 'Notebooks, pens, art paper' },
  { date: '2026-11-19', label: 'Pizza night', category: 'dining', amount: -38.4, note: 'Takeaway, Friday treat' },
  { date: '2026-11-21', label: 'GreenMart weekly shop', category: 'groceries', amount: -131.45, note: 'Weekly shop, three days of meals' },
  { date: '2026-11-23', label: 'Cinema + popcorn', category: 'fun', amount: -46.0, note: 'Saturday matinee, four tickets' },
  { date: '2026-11-25', label: 'Water bill', category: 'utilities', amount: -54.6, note: 'October–November water' },
  { date: '2026-11-26', label: 'Transfer to savings', category: 'savings', amount: -900.0, note: 'Automatic move to the emergency fund' },
];

export const BILLS = [
  { id: 'internet', label: 'Internet — FiberNet', amount: 59.99, due: '2026-11-28', paid: false },
  { id: 'phone', label: 'Phone — MobileTwo', amount: 45.0, due: '2026-11-29', paid: false },
  { id: 'insurance', label: 'Home insurance — HomeCover', amount: 132.0, due: '2026-12-01', paid: false },
  { id: 'gym', label: 'Gym — FitLife', amount: 32.0, due: '2026-12-03', paid: true },
];

export const GOALS = [
  { id: 'emergency', label: 'Emergency fund', saved: 4200, target: 6000, note: 'Six months of essentials, kept in a separate account.' },
  { id: 'trip', label: 'Summer seaside trip', saved: 1150, target: 2400, note: 'Train tickets, a cottage, and ice cream money.' },
  { id: 'laptop', label: 'New laptop for Maya', saved: 380, target: 1200, note: 'Her work laptop is eight years old and fading.' },
];

export const PLANNER_DEFAULTS = {
  income: 6850,
  savingTarget: 900,
};
