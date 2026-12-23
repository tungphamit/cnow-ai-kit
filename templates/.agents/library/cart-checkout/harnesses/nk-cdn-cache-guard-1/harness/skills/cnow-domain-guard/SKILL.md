---
name: cnow-domain-guard
description: Enforce Cnow domain invariants across 6 core domains
---

# Cnow Domain Guard Skill

- Finance: Deduct REFUND, isolate AMOUNT_MISMATCH, enforce 3-layer order-entity QR/VA routing and IPN guard.
- Marketplace: Block CANCELLED/UNPAID early and require 2-tier erpSku.
- WMS: Exclude quarantine warehouses (is_hold=true) and deduct stock in RAM.
- Checkout: Retain auto_applied and manual_committed eligible vouchers, keep flash-sale counters >= 0 with daily rollover guard, and avoid Set-Cookie on anonymous public CDN routes.
- Admin Portal: Fallback to raw master data code when translation is empty and enforce draw/backfill/ticket scope locks.
- Git Governance: Block contaminated branches with foreign commits from dev/uat/staging.
