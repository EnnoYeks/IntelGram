# Future agent contract (stub only)

No WhatsApp or autonomous agent implementation is included in Service 3 v1.

When introduced, an agent may call only these application operations:

- `getCatalog`
- `quotePrice`
- `createObligation`
- `requestPayment`
- `getPaymentStatus`
- `sendReceiptLink`

The agent must never write payment status, confirmation timestamps, provider references, stock levels, or ledger events directly. Payment confirmation remains exclusively in the verified provider callback plus provider-status-check path.

The same server-side `createOrder()` application service used by the web checkout must be callable by a future WhatsApp agent. The agent may request actions; it cannot grant itself authority or bypass business membership and validation rules.