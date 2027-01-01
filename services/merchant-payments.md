# Merchant payments decision

## Who sells and who gets paid

The retail merchant sells to the shopper. Retail OS bills the merchant separately for software.
Start with a connected account per merchant legal entity and provider, with store locations
and readers mapped underneath. Never use the platform account as a fallback for a shopper charge.

In supported markets use Stripe Connect hosted onboarding and direct charges. Only finance
administrators can connect, replace or disconnect an account. Resolve the account from the
authenticated tenant and store on the server. Verify country, currency, charges, payout status
and the capability for the requested method. Confirm Terminal support separately for the
reader location. Where unsupported, qualify a local acquiring provider before enabling cards.

## Merchant controls and data

- Offer cash per store. Configure in-person card, online payment link, saved card with consent,
  and manual bank transfer independently. A transfer needs reconciliation before settlement.
- Integrations owns provider authorization, secret references, account events and revocation.
  POS owns the sale, tender allocations, attempts, inventory, refunds and receipt. Keep
  subscription invoices separate from merchant sales invoices and fiscal submissions.
- Record each split tender separately with amount, currency, account, provider reference
  and retry key. Apply change only to cash. Complete a sale once verified allocations
  cover the total. If a later leg fails, preserve previous captures and collect only the balance
  or reverse them. Refund through the original account and method.
- Verify signatures and account ownership, deduplicate events, and reconcile unknown outcomes
  before retrying. Never infer capture from a reader status or user-supplied state.
  Reconcile gross sales, fees, refunds, disputes and payouts by account and currency.

## Evidence and release gates

Academorix Legacy at c0e828e implements direct charges in
services/pay/commerce/src/modules/commerce/actions/api-connect.action.ts and connected
events in webhook.action.ts. Its front desk till distinguishes cash, terminal and saved card.
These are implementation references. Figentra Billing reuse still needs source review.

Retail OS currently has a cash finalizer. Before accepting cards, replace user-asserted
capture in ResolvePaymentAttemptAction with verified provider evidence. Test cross-merchant
events, duplicate callbacks, lost responses, partial refunds and printer failure after capture.
The till adapter requires an authenticated CheckoutSession. The demo roster cannot supply one.
A pending request currently lives in browser storage. Add durable device recovery, conflict
resolution and server-side expected-price validation before a live pilot.
