// Boot and routing: one hash route per page, one delegated listener for
// every control, and a re-render after every change so the page always
// shows the state as it stands.

import { PLANNER_DEFAULTS } from './data.js';
import { loadState, addTransaction, removeTransaction, toggleBillPaid, addToGoal, setBudgetCap } from './store.js';
import { renderOverview, renderTransactions, renderBudgets, renderBills, renderPlanner, renderNotFound } from './views.js';

const state = loadState();
const plannerInputs = { income: PLANNER_DEFAULTS.income, savingTarget: PLANNER_DEFAULTS.savingTarget };
const txFilter = { query: '', category: 'all' };

const ROUTES = {
  '/': renderOverview,
  '/transactions': (current) => renderTransactions(current, txFilter),
  '/budgets': renderBudgets,
  '/bills': renderBills,
  '/planner': () => renderPlanner(state, plannerInputs),
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '');
  return hash === '' ? '/' : hash;
}

function render() {
  const route = currentRoute();
  const view = document.getElementById('view');
  const renderPage = ROUTES[route] || renderNotFound;
  view.innerHTML = renderPage(state);
  document.querySelectorAll('.nav-link').forEach((link) => {
    const target = link.getAttribute('href').replace(/^#/, '') || '/';
    link.setAttribute('aria-current', target === route ? 'page' : 'false');
  });
  const titles = {
    '/': 'Overview',
    '/transactions': 'Transactions',
    '/budgets': 'Budgets',
    '/bills': 'Bills & savings goals',
    '/planner': '50 / 30 / 20 planner',
  };
  document.title = 'Hearth Ledger — ' + (titles[route] || 'Household budget');
}

function handleAction(element) {
  const action = element.getAttribute('data-action');
  if (action === 'remove-tx') {
    removeTransaction(state, Number(element.getAttribute('data-index')));
    render();
  }
  if (action === 'toggle-bill') {
    toggleBillPaid(state, element.getAttribute('data-id'));
    render();
  }
  if (action === 'goal-add') {
    addToGoal(state, element.getAttribute('data-id'), 50);
    render();
  }
}

function handleInput(element) {
  const action = element.getAttribute('data-action');
  if (action === 'filter-query') {
    txFilter.query = element.value;
    const view = document.getElementById('view');
    const caret = element.selectionStart;
    render();
    const next = view.querySelector('[data-action="filter-query"]');
    if (next) {
      next.focus();
      next.setSelectionRange(caret, caret);
    }
  }
}

document.getElementById('view').addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (target) handleAction(target);
});

document.getElementById('view').addEventListener('input', (event) => {
  handleInput(event.target);
});

document.getElementById('view').addEventListener('change', (event) => {
  const target = event.target;
  if (target.getAttribute('data-action') === 'filter-category') {
    txFilter.category = target.value;
    render();
  }
  if (target.getAttribute('data-action') === 'cap') {
    const cap = Math.max(Number(target.value) || 0, 0);
    setBudgetCap(state, target.getAttribute('data-category'), cap);
    render();
  }
  if (target.closest('form[data-action="planner"]')) {
    const form = target.closest('form');
    plannerInputs.income = Math.max(Number(form.elements.income.value) || 0, 0);
    plannerInputs.savingTarget = Math.max(Number(form.elements.savingTarget.value) || 0, 0);
    render();
  }
});

document.getElementById('view').addEventListener('submit', (event) => {
  const form = event.target;
  if (form.getAttribute('data-action') !== 'add-tx') return;
  event.preventDefault();
  const direction = form.elements.direction.value;
  const amount = Math.abs(Number(form.elements.amount.value) || 0);
  if (amount <= 0) return;
  addTransaction(state, {
    date: form.elements.date.value || '2026-11-27',
    label: form.elements.label.value.trim(),
    category: form.elements.category.value,
    amount: direction === 'in' ? amount : -amount,
    note: 'Added by hand on this device',
  });
  txFilter.query = '';
  txFilter.category = 'all';
  render();
});

window.addEventListener('hashchange', render);
render();
