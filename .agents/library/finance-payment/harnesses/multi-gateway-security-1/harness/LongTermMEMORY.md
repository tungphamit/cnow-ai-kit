# Long-Term Memory — multi-gateway-security-1

- Check `VA` fields (`systemName`, `eksPrivateKey`, `pgpPrivateKey`, `noOfVariableLayer`) before `merchantSecretKey` (`CYBERSOURCE`) in `resolvePaymentProviderGateway()`.
- Use `params.paidAmount !== undefined && params.paidAmount !== null` instead of falsy check `if (params.paidAmount)` so `bankTransactionAmount: 0` is persisted on `0 VND` tampering.
