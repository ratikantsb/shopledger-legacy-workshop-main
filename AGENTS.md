# Repository guidance

## Understand the change before editing

- Trace the behavior from the UI or route through the business logic and data store before changing code. Search for every caller of a function whose behavior will change.
- Keep changes focused on the requested behavior. Preserve existing API fields, response shapes, and supported input formats unless the task explicitly changes them.
- Prefer the existing helper or shared business rule over a second implementation. Pricing, coupons, GST, dates, inventory, and Khata rules should stay consistent wherever they are used.

## Project conventions

- This is a small CommonJS application using Express and browser JavaScript without a build step. Follow its existing style: `var`, function expressions, and `require()`; do not introduce a framework or transpilation requirement for a localized change.
- Keep route handlers focused on HTTP input/output and orchestration. Put reusable domain behavior in the appropriate `lib/` module.
- Use the established response conventions: JSON for API results, a meaningful 4xx status for invalid requests, and an `{ error: ... }` message for API failures.
- Preserve persisted data compatibility. `data/db.json` is the live local store, order dates are stored as `DD/MM/YYYY`, and existing order lines identify products with `id`.
- Treat request data as untrusted. Parse and validate numbers before arithmetic, reject non-finite values, and escape user-controlled values when rendering HTML.
- Do not add dependencies for work that can be handled with the current Node.js and Express stack. Do not commit secrets or expose configured credentials in responses or documentation.

## Domain rules to keep aligned

- Use shared pricing and tax helpers so checkout, invoice rendering, preview, and reconciliation calculate the same figures.
- Sellable stock is physical stock minus reserved units. Order placement deducts committed quantities from physical stock; cancellation restores those quantities exactly once.
- Khata balances derive from opening balance, billed total, and settled total. Keep monetary updates numeric and rounded consistently.
- Use `lib/dates.js` for parsing and comparing supported date formats. Do not compare display-formatted `DD/MM/YYYY` strings as chronological dates.

## Data safety and verification

- Avoid editing `data/db.json` to make a code change appear to work. Exercise logic with in-memory copies or isolated fixtures so local business data remains intact.
- Before changing persistence or cancellation behavior, check duplicate calls and repeated actions; operations should not apply stock or ledger changes twice.
- Inspect the final diff for unrelated edits and unintended API or data-shape changes.
- `package.json` currently has no test suite: its `npm test` script is a placeholder. Do not claim tests passed unless a real verification command was run. For a behavior change, use focused checks when requested and report exactly what was checked.
- Do not push, publish, or rewrite Git history unless the user explicitly asks.
