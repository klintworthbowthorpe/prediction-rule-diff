# prediction-rule-diff

Zero-dependency, offline **settlement-rule regression tester** for prediction markets and event contracts. Built for data QA, market-integrity, and compliance teams working with **their own or explicitly licensed rule texts** — zero scraping, zero wallet connection, zero trade execution.

## Why "identical" markets diverge

Even flagship macro contracts can settle differently on edge cases. Example modeled as a labeled counterfactual (`SYNTHETIC_DEMO_ONLY`):

- **Polymarket Dec 2026 Fed rule** (`ceil25`): rounds a hypothetical **12.5 bps** move up into the **25 bps** bracket.
- **Kalshi `KXFEDDECISION` Dec 2026 rule** (`exact25`): requires an actual **25 bps** move.

Across **21 built-in test pairs** (20 synthetic rule pairs + 1 Fed counterfactual, all `SYNTHETIC_DEMO_ONLY`), this tool checks rounding thresholds, timezone cutoffs, missing `Other` placeholders, cancellations/postponements, source fallbacks, and oracle dispute windows. Unknown or missing fields always route to `manualReview`.

## Quickstart (Node >= 22, 0 dependencies)

```bash
npm test
npm run demo
```

## White-Label Pilot

- **Fixed-Scope Rule QA Pack**: **$10,000 USDC** (**$5,000 USDC** at kickoff, up to 50 authorized rule pairs + 1 re-test)
- **Settlement**: Direct **Base native USDC** after lawful contracting review.
- **Hub**: https://klintworthbowthorpe.xyz · **Contact**: hello@klintworthbowthorpe.cv
