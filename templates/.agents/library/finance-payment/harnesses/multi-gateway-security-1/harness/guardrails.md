# Guardrails — multi-gateway-security-1

- Zero Cross-Domain Write: `ecom-finance` only writes to Finance collections; order updates go through `TopicFinanceOrderPaidMessage`.
- Mandatory Atomic CAS `{ status: { $ne: SUCCESS } }` in `PaymentTransactionConsumerService`.
- Reject `paidAmount <= 0 || !Number.isFinite(paidAmount)` and IEEE 754 float mismatch (`> 0.01 VND` / `> 1 VND`) as `AMOUNT_MISMATCH`.
- Mandatory `OrderService.validateInventory()` invariant (`0 diff lines`).
