---
name: cnow-domain-guard
description: Enforce Cnow domain invariants for TCB PGW, Marketplace SKU, and WMS stock
---

# Cnow Domain Guard Skill

- Finance: Deduct REFUND and isolate AMOUNT_MISMATCH.
- Marketplace: Block CANCELLED/UNPAID early and require 2-tier erpSku.
- WMS: Exclude quarantine warehouses (is_hold=true) and deduct stock in RAM.
