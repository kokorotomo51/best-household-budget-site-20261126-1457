// One renderer per page. Each returns the page's HTML as a string; the
// router drops it into #view. Controls carry data-action attributes and
// the router handles them in one place.

import { CATEGORIES, HOUSEHOLD } from './data.js';
import { formatMoney, formatMoneyShort, formatDate, formatPercent, escapeHtml } from './format.js';
import { spendingBars, shareDonut, budgetMeter, goalMeter } from './charts.js';
import { totalsFor, categoryLabel, categoryColor, upcomingBills, plannerMath } from './store.js';

function statCard(label, value, hint) {
  return (
    '<article class="stat"><p class="stat-label">' + label + '</p>' +
    '<p class="stat-value">' + value + '</p><p class="stat-hint">' + hint + '</p></article>'
  );
}

function transactionRows(entries, removable) {
  return entries
    .map(({ row, index }) => {
      const isIncome = row.category === 'income';
      const amountClass = isIncome ? 'amount in' : 'amount out';
      const removeButton = removable
        ? ' <button class="mini-btn" data-action="remove-tx" data-index="' + index + '" type="button">Remove</button>'
        : '';
      return (
        '<li class="tx">' +
        '<div class="tx-main"><p class="tx-label">' + escapeHtml(row.label) + '</p>' +
        '<p class="tx-note">' + escapeHtml(row.note) + '</p></div>' +
        '<div class="tx-side"><span class="tx-meta">' + formatDate(row.date) + ' · ' + categoryLabel(row.category) + '</span>' +
        '<span class="' + amountClass + '">' + formatMoney(row.amount) + '</span>' + removeButton + '</div></li>'
      );
    })
    .join('');
}

export function renderOverview(state) {
  const totals = totalsFor(state);
  const savingsRate = totals.income > 0 ? Math.round((totals.spentByCategory.savings / totals.income) * 100) : 0;
  const barRows = CATEGORIES.map((category) => ({
    label: category.label,
    amount: totals.spentByCategory[category.id],
    color: category.color,
  })).sort((a, b) => b.amount - a.amount);
  const maxAmount = Math.max(...barRows.map((row) => row.amount), 1);
  const donutParts = barRows
    .filter((row) => row.amount > 0)
    .map((row) => ({ label: row.label, amount: row.amount, color: row.color }));
  const recent = state.transactions.slice(0, 3).map((row, index) => ({ row, index }));
  const bills = upcomingBills(state);
  const groceryCap = state.caps.groceries;
  const groceryLeft = Math.max(groceryCap - totals.spentByCategory.groceries, 0);

  return (
    '<section class="page-head"><h1>November, at a glance</h1>' +
    '<p>' + HOUSEHOLD.name + ' · ' + HOUSEHOLD.members + ' · every figure below is live from the household ledger.</p></section>' +
    '<section class="stats">' +
    statCard('Money in', formatMoney(totals.income), 'Two salaries, 1–7 November') +
    statCard('Money out', formatMoney(totals.spent), 'All spending plus savings moves') +
    statCard('Left to spend', formatMoney(totals.left), 'Income minus everything out') +
    statCard('Saved this month', savingsRate + '% of income', formatMoney(totals.spentByCategory.savings) + ' moved to savings') +
    '</section>' +
    '<section class="grid-two">' +
    '<article class="card"><h2>Where the money went</h2>' + spendingBars(barRows, maxAmount) + '</article>' +
    '<article class="card"><h2>Share of spending</h2>' + shareDonut(donutParts) +
    '<p class="card-note">Housing is the biggest slice, as it should be. Groceries are second — ' +
    formatMoney(groceryLeft) + ' of the ' + formatMoney(groceryCap) + ' grocery budget is still in the pot.</p></article>' +
    '</section>' +
    '<section class="grid-two">' +
    '<article class="card"><h2>Recent money moves</h2><ul class="tx-list">' + transactionRows(recent, false) + '</ul>' +
    '<p class="card-link"><a href="#/transactions">See all ' + state.transactions.length + ' transactions →</a></p></article>' +
    '<article class="card"><h2>Bills coming up</h2><ul class="bill-list">' +
    bills
      .map(
        (bill) =>
          '<li><span>' + escapeHtml(bill.label) + '</span><span>' + formatMoney(bill.amount) + ' · due ' + formatDate(bill.due) + '</span></li>',
      )
      .join('') +
    '</ul><p class="card-link"><a href="#/bills">Bills &amp; savings goals →</a></p></article>' +
    '</section>'
  );
}

export function renderTransactions(state, filter) {
  const query = (filter.query || '').toLowerCase();
  const wanted = filter.category || 'all';
  const rows = state.transactions
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => (wanted === 'all' || row.category === wanted) &&
      (query === '' || row.label.toLowerCase().includes(query) || row.note.toLowerCase().includes(query)));
  const options = ['<option value="all">Every category</option>']
    .concat(
      ['income'].concat(CATEGORIES.map((category) => category.id)).map(
        (id) =>
          '<option value="' + id + '"' + (wanted === id ? ' selected' : '') + '>' + categoryLabel(id) + '</option>',
      ),
    )
    .join('');
  const categoryOptions = CATEGORIES.map(
    (category) => '<option value="' + category.id + '">' + category.label + '</option>',
  ).join('') + '<option value="income">Income</option>';

  return (
    '<section class="page-head"><h1>Transactions</h1>' +
    '<p>Every dollar in and out, newest first. Add one and the whole site updates.</p></section>' +
    '<section class="card"><h2>Add a transaction</h2>' +
    '<form class="add-form" data-action="add-tx">' +
    '<label>Date<input type="date" name="date" value="2026-11-27" required></label>' +
    '<label>What was it?<input type="text" name="label" maxlength="60" placeholder="e.g. GreenMart weekly shop" required></label>' +
    '<label>Category<select name="category">' + categoryOptions + '</select></label>' +
    '<label>Amount ($)<input type="number" name="amount" step="0.01" min="0.01" placeholder="42.50" required></label>' +
    '<label>Money direction<select name="direction"><option value="out">Money out</option><option value="in">Money in</option></select></label>' +
    '<button class="btn" type="submit">Add it</button></form>' +
    '<p class="form-note">Money out counts as spending in its category; money in counts as income.</p></section>' +
    '<section class="card"><h2>' + rows.length + ' matching moves</h2>' +
    '<div class="filters"><label>Search<input type="search" name="query" data-action="filter-query" value="' + escapeHtml(filter.query || '') + '" placeholder="Search labels and notes"></label>' +
    '<label>Category<select name="category" data-action="filter-category">' + options + '</select></label></div>' +
    '<ul class="tx-list">' + transactionRows(rows, true) + '</ul>' +
    '<p class="card-note">Removing a transaction takes it out of every total on the site.</p></section>'
  );
}

export function renderBudgets(state) {
  const totals = totalsFor(state);
  const cards = CATEGORIES.map((category) => {
    const spent = totals.spentByCategory[category.id];
    const cap = state.caps[category.id];
    const left = Math.max(cap - spent, 0);
    const over = spent > cap;
    const status = over
      ? '<p class="over">Over budget by ' + formatMoney(spent - cap) + '</p>'
      : '<p class="left">' + formatMoney(left) + ' left of ' + formatMoney(cap) + '</p>';
    return (
      '<article class="budget-card"><div class="budget-top"><h3>' + category.label + '</h3>' +
      '<span class="budget-spent">' + formatMoney(spent) + '</span></div>' +
      budgetMeter(spent, cap, category.color) +
      '<div class="budget-bottom">' + status +
      '<label>Monthly cap $<input type="number" min="0" step="1" value="' + cap + '" data-action="cap" data-category="' + category.id + '"></label></div></article>'
    );
  }).join('');

  return (
    '<section class="page-head"><h1>Budgets</h1>' +
    '<p>' + formatMoney(totals.capTotal) + ' planned across ' + CATEGORIES.length + ' categories · ' +
    formatMoney(totals.budgetLeft) + ' still unspent in the pots.</p></section>' +
    '<section class="budget-grid">' + cards + '</section>' +
    '<section class="card"><h2>How the pots work</h2>' +
    '<p>Each pot is a monthly cap the household agreed together. Change a cap and the bars move at once — ' +
    'the totals on the overview page follow the same numbers, so nothing here can drift away from the rest of the site.</p></section>'
  );
}

export function renderBills(state) {
  const billItems = state.bills
    .map(
      (bill) =>
        '<li class="bill-row' + (bill.paid ? ' paid' : '') + '"><div><p class="tx-label">' + escapeHtml(bill.label) + '</p>' +
        '<p class="tx-note">Due ' + formatDate(bill.due) + '</p></div>' +
        '<div class="tx-side"><span class="amount out">' + formatMoney(bill.amount) + '</span>' +
        '<button class="mini-btn" data-action="toggle-bill" data-id="' + bill.id + '" type="button">' +
        (bill.paid ? 'Mark unpaid' : 'Mark paid') + '</button></div></li>',
    )
    .join('');
  const goalCards = state.goals
    .map((goal) => {
      const done = goal.saved >= goal.target;
      return (
        '<article class="goal-card"><h3>' + escapeHtml(goal.label) + '</h3>' +
        '<p class="goal-numbers">' + formatMoney(goal.saved) + ' of ' + formatMoney(goal.target) + ' · ' +
        formatPercent(goal.saved, goal.target) + '</p>' +
        goalMeter(goal.saved, goal.target, '#2e7d5b') +
        '<p class="card-note">' + escapeHtml(goal.note) + '</p>' +
        (done
          ? '<p class="goal-done">Goal reached — well done.</p>'
          : '<button class="btn small" data-action="goal-add" data-id="' + goal.id + '" type="button">Add $50</button>') +
        '</article>'
      );
    })
    .join('');

  return (
    '<section class="page-head"><h1>Bills &amp; savings goals</h1>' +
    '<p>What is due before the month ends, and what the household is saving toward.</p></section>' +
    '<section class="card"><h2>Upcoming bills</h2><ul class="tx-list">' + billItems + '</ul>' +
    '<p class="card-note">Marking a bill paid moves it off the overview page’s coming-up list.</p></section>' +
    '<section><h2 class="section-title">Savings goals</h2><div class="goal-grid">' + goalCards + '</div></section>'
  );
}

export function renderPlanner(state, inputs) {
  const income = inputs.income;
  const savingTarget = inputs.savingTarget;
  const math = plannerMath(income, savingTarget, state);
  const verdict =
    math.remainder < 0
      ? 'Short by ' + formatMoney(Math.abs(math.remainder)) + ': needs, wants and the saving target add up to more than the income. Lower the saving target or trim a want.'
      : formatMoney(math.remainder) + ' unassigned: give every dollar a job — raise the saving target or move money into a goal.';

  return (
    '<section class="page-head"><h1>50 / 30 / 20 planner</h1>' +
    '<p>The old rule of thumb, measured against this household’s real November spending: half for needs, under a third for wants, a fifth saved.</p></section>' +
    '<section class="card"><h2>Your numbers</h2>' +
    '<form class="planner-form" data-action="planner">' +
    '<label>Monthly income ($)<input type="number" name="income" min="0" step="10" value="' + income + '"></label>' +
    '<label>Monthly saving target ($)<input type="number" name="savingTarget" min="0" step="10" value="' + savingTarget + '"></label>' +
    '</form></section>' +
    '<section class="grid-three">' +
    '<article class="plan-card"><h3>Needs · 50%</h3><p class="plan-value">' + formatMoney(math.needs) + '</p>' +
    '<p class="card-note">Target ' + formatMoney(income * 0.5) + ' · actually ' + formatPercent(math.needs, income) + ' of income. Housing, groceries, utilities, transport, health, school.</p></article>' +
    '<article class="plan-card"><h3>Wants · 30%</h3><p class="plan-value">' + formatMoney(math.wants) + '</p>' +
    '<p class="card-note">Target ' + formatMoney(income * 0.3) + ' · actually ' + formatPercent(math.wants, income) + ' of income. Dining out, subscriptions, fun.</p></article>' +
    '<article class="plan-card"><h3>Savings · 20%</h3><p class="plan-value">' + formatMoney(math.savings) + '</p>' +
    '<p class="card-note">Target ' + formatMoney(income * 0.2) + ' · actually ' + formatPercent(math.savings, income) + ' of income at this target.</p></article>' +
    '</section>' +
    '<section class="card verdict"><h2>The verdict</h2><p>' + verdict + '</p>' +
    '<p class="card-note">Needs are well inside their half, wants are far under their third — this household’s pinch point is the saving habit, not the spending. ' +
    'The planner’s figures come from the same ledger as every other page.</p></section>'
  );
}

export function renderNotFound() {
  return (
    '<section class="page-head"><h1>That page is not in the ledger</h1>' +
    '<p>Use the links above — every page of this site is one click away.</p></section>'
  );
}
