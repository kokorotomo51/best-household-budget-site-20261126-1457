# Hearth Ledger — Household Budget Site

[![make.fun bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/kokorotomo51/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/kokorotomo51/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Hearth Ledger is a household budget site for the fictional Okafor household, November 2026. It runs entirely in the browser from its own static files — no account, no network, nothing leaves the device.

Bounty page: https://make.fun/bounty/best-household-budget-site-20261126-1457

## What it does

- **Overview** — money in, money out, left to spend, and the saving rate, plus spending bars and a share-of-spending chart, recent moves, and bills coming up.
- **Transactions** — every dollar in and out, newest first, with search and category filters, a working add-a-transaction form, and remove buttons. Adding one updates every total on the site.
- **Budgets** — ten monthly pots with progress bars and editable caps; the totals on the overview follow the same numbers.
- **Bills & Goals** — upcoming bills with working paid toggles, and three savings goals with working add-money buttons.
- **Planner** — a 50 / 30 / 20 planner measured against the household's real spending, with income and saving-target inputs that recompute the verdict live.

## Layout

- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's vendored library.
- `app/` — the site itself, plain static files with no build step: `index.html`, `styles.css`, and one JavaScript module per job (`data.js` figures, `format.js` formatting, `charts.js` SVG charts, `store.js` state and totals, `views.js` page renderers, `main.js` routing and controls).
- `screenshots/` — four real renders of the site in a browser: the overview, transactions, budgets, and the planner at phone size.
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged.

## Run it

Serve `app/` with any static server and open `index.html`, for example:

```sh
cd app && python3 -m http.server 8080
```

Then open http://localhost:8080 in a browser. To produce the hand-in output:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
