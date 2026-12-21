---
name: cnow-domain-guard
description: Enforce Cnow domain invariants across 6 core domains
---

# Cnow Domain Guard Skill

- Finance: Deduct REFUND and isolate AMOUNT_MISMATCH.
- Marketplace: Block CANCELLED/UNPAID early and require 2-tier erpSku.
- WMS: Exclude quarantine warehouses (is_hold=true) and deduct stock in RAM.
- Checkout: Retain both auto_applied and manual_committed eligible vouchers.
- Admin Portal: Fallback to raw master data code when translation is empty.
- Git Governance: Block squash if foreign commits from dev/uat/staging exist.
