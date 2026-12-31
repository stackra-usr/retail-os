# Academorix production lessons for Retail OS

The owner confirms Academorix Legacy is in production. This source review covers revision
[c0e828e](https://github.com/academorix/academorix-legacy/tree/c0e828e). The deployed revision,
configuration, incident rate and actual transaction history have not been verified. The linked tests
were read, not executed. See the [54-service inventory](README.md).

## A sale can be paid before a receipt exists

The
[front desk payment handler](https://github.com/academorix/academorix-legacy/blob/c0e828e/services/desk/front-desk/src/modules/till/actions/till.action.ts#L380-L496)
checks the till and reads receipt settings before taking payment. It sends a stable key to commerce,
then records the till movement separately. If the amount cannot be established, payment may already
be recorded. Retrying the same key lets the desk retrieve the payment and finish the receipt. The
desk checks for a prior movement by order and keeps the original receipt number.

**Retail decision.** Commit the cash sale, cash movement, receipt, stock movements and audit outbox
together. Print after commit. A printer failure offers a reprint of the issued number. For external
payments persist a payment attempt before contacting the provider. An ambiguous result requires
status lookup or reconciliation before another charge. Give each tender its own ID so future split
payments can share one order.

## Two kinds of duplicate

[Commerce writeOp](https://github.com/academorix/academorix-legacy/blob/c0e828e/services/pay/commerce/src/modules/commerce/services/op.service.ts#L146-L209)
serializes a tenant, operation and request key. It checks the request fingerprint, stores the
response with the transaction and stages events.
[Concurrency tests](https://github.com/academorix/academorix-legacy/blob/c0e828e/services/pay/commerce/src/__tests__/concurrency.test.ts)
address different keys competing over the same money.

**Retail decision.** Authenticate and check store grants on replay. Save the sale ID and attempt key
before submission. Reject changed payloads under the same key. Lock a common sale or stock row for
different keys. A sale must have only one finalization regardless of how many devices attempt it.

## The drawer needs independent review

[Closing and review](https://github.com/academorix/academorix-legacy/blob/c0e828e/services/desk/front-desk/src/modules/till/actions/till.action.ts#L506-L636)
distinguish the expected amount, counted amount and difference. A variance requires a reason. A
variance above policy needs a second person.
[Manual invoice cash](https://github.com/academorix/academorix-legacy/blob/c0e828e/services/pay/commerce/src/modules/commerce/actions/till-cash.action.ts)
shows why alternate payment paths must reach the drawer.

**Retail decision.** Store opening float plus cash received minus change and cash refunds plus
deposits minus withdrawals. Exclude card payments. Require every cash entry to reference its source
uniquely. Stop new transactions on a closing shift, reconcile pending attempts, and prevent
self-approval.

## Inventory and refunds are separate decisions

[Stock](https://github.com/academorix/academorix-legacy/blob/c0e828e/services/pay/commerce/src/modules/shop/actions/stock.ts#L385-L444)
locks branch and variant levels, checks supplied versions, rejects negative outcomes and appends
movements. The source describes sold and returned movements. I traced counts, adjustments, transfers
and kit issues but could not verify the order path calling this helper for sales or returns. That
remains an evidence gap.

[Refund routing](https://github.com/academorix/academorix-legacy/blob/c0e828e/services/pay/commerce/src/modules/commerce/services/refunds.service.ts#L385-L418)
tracks the remaining refundable amount by original payment channel.
[Webhook tests](https://github.com/academorix/academorix-legacy/blob/c0e828e/services/pay/commerce/src/modules/commerce/__tests__/refund-webhook.test.ts)
cover duplicates and failed refunds.

**Retail decision.** Track returned units separately from refunded money. Restock only accepted
resalable units. Record damaged stock separately. A failed provider refund needs a compensating
financial entry without a second inventory movement.

## Acceptance scenarios before live sales

| Exercise                                                       | Required observation                                                                              |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| One unit left, simultaneous sales at two tills                 | Exactly one sale and one deduction across the two online requests                                 |
| Disconnect after commit, then retry and reprint                | Original sale and receipt IDs, unchanged stock and cash after retry                               |
| A payment succeeds but local confirmation fails                | Recover by attempt ID, no second charge, one receipt                                              |
| Return one of two units, repeat webhook, then return the other | Refund capped by tender and units, no repeated posting or restock                                 |
| Close with a cash discrepancy over policy                      | Reason recorded, independent reviewer required, card receipts excluded                            |
| Replay an old request with revoked store access                | No receipt data disclosed, no new movement                                                        |
| Two disconnected devices sell the last unit                    | Preserve both cash facts, flag the inventory conflict for review under an explicit offline policy |
