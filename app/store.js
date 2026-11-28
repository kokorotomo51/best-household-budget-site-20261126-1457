// The household's working state: the shipped figures plus anything the
// household changes in the browser. Changes stay on the device, in
// localStorage when the browser allows it, and everything on every page
// is derived from this one state, so the figures always agree.

import { TRANSACTIONS, BUDGET_CAPS, BILLS, GOALS, CATEGORIES } from './data.js';

const STORAGE_KEY = 'hearth-ledger-v1';

function readSaved() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return null;
    return parsed;
  } catch (error) {
    return null;
  }
}

function writeSaved(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    // Private mode or a blocked store: the site keeps working in memory.
  }
}

export function freshState() {
  return {
    transactions: TRANSACTIONS.map((row) => ({ ...row })),
    caps: { ...BUDGET_CAPS },
    bills: BILLS.map((bill) => ({ ...bill })),
    goals: GOALS.map((goal) => ({ ...goal })),
  };
}

export function loadState() {
  const saved = readSaved();
  if (!saved) return freshState();
  const state = freshState();
  state.transactions = saved.transactions;
  if (saved.caps) state.caps = { ...state.caps, ...saved.caps };
  if (Array.isArray(saved.bills)) {
    state.bills = state.bills.map((bill) => {
      const changed = saved.bills.find((row) => row.id === bill.id);
      return changed ? { ...bill, paid: Boolean(changed.paid) } : bill;
    });
  }
  if (Array.isArray(saved.goals)) {
    state.goals = state.goals.map((goal) => {
      const changed = saved.goals.find((row) => row.id === goal.id);
      return changed ? { ...goal, saved: Number(changed.saved) || goal.saved } : goal;
    });
  }
  return state;
}

export function saveState(state) {
  writeSaved(state);
}

export function addTransaction(state, entry) {
  state.transactions.unshift({
    date: entry.date,
    label: entry.label,
    category: entry.category,
    amount: entry.amount,
    note: entry.note || 'Added by hand',
  });
  saveState(state);
}

export function removeTransaction(state, index) {
  state.transactions.splice(index, 1);
  saveState(state);
}

export function toggleBillPaid(state, billId) {
  const bill = state.bills.find((row) => row.id === billId);
  if (bill) bill.paid = !bill.paid;
  saveState(state);
}

export function addToGoal(state, goalId, amount) {
  const goal = state.goals.find((row) => row.id === goalId);
  if (goal) goal.saved = Math.min(goal.saved + amount, goal.target);
  saveState(state);
}

export function setBudgetCap(state, categoryId, cap) {
  state.caps[categoryId] = cap;
  saveState(state);
}

export function categoryLabel(categoryId) {
  if (categoryId === 'income') return 'Income';
  const found = CATEGORIES.find((row) => row.id === categoryId);
  return found ? found.label : categoryId;
}

export function categoryColor(categoryId) {
  const found = CATEGORIES.find((row) => row.id === categoryId);
  return found ? found.color : '#5b7fa6';
}

export function totalsFor(state) {
  const spentByCategory = {};
  for (const category of CATEGORIES) spentByCategory[category.id] = 0;
  let income = 0;
  let spent = 0;
  for (const row of state.transactions) {
    if (row.category === 'income') {
      income += row.amount;
    } else {
      spent += Math.abs(row.amount);
      if (spentByCategory[row.category] !== undefined) spentByCategory[row.category] += Math.abs(row.amount);
    }
  }
  const capTotal = Object.values(state.caps).reduce((sum, cap) => sum + cap, 0);
  const budgetLeft = Math.max(capTotal - spent, 0);
  return { income, spent, left: income - spent, spentByCategory, capTotal, budgetLeft };
}

export function upcomingBills(state) {
  return state.bills.filter((bill) => !bill.paid);
}

export function plannerMath(income, savingTarget, state) {
  const totals = totalsFor(state);
  const needsIds = ['housing', 'groceries', 'utilities', 'transport', 'health', 'kids'];
  const wantsIds = ['dining', 'subscriptions', 'fun'];
  const needs = needsIds.reduce((sum, id) => sum + totals.spentByCategory[id], 0);
  const wants = wantsIds.reduce((sum, id) => sum + totals.spentByCategory[id], 0);
  const savings = Math.min(savingTarget, income);
  const needsShare = income > 0 ? needs / income : 0;
  const wantsShare = income > 0 ? wants / income : 0;
  const savingsShare = income > 0 ? savings / income : 0;
  const remainder = income - needs - wants - savings;
  return { needs, wants, savings, remainder, needsShare, wantsShare, savingsShare };
}
