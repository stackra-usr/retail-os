/**
 * Stackra file contract:
 * Purpose: Build @stackra/fiscal FiscalDocument payloads for Egypt ETA B2C e-receipts.
 * Boundary: deterministic builder over @stackra/money and @stackra/fiscal contracts. No network I/O.
 * Runtime: isomorphic
 * Governing contract: ADR 0294, ADR 0364
 */
import { Service } from "@stackra/container";
import {
  type FiscalDocument,
  FiscalDocumentKind,
  type FiscalLine,
  PartyKind,
} from "@stackra/fiscal/contracts";
import { Money } from "@stackra/money";
import type { EtaReceiptInput } from "#modules/receipts/types/eta-receipt-input.type";

const BPS_PERCENT_DIVISOR = 100;

/** Builds Egypt ETA simplified fiscal receipts conforming to @stackra/fiscal. */
export class FiscalReceiptService extends Service {
  /** Construct a balanced @stackra/fiscal FiscalDocument (net + tax = gross) for ETA B2C submission. */
  buildEtaReceipt(input: EtaReceiptInput): FiscalDocument {
    const currency = Money.zero(input.currency).currency;
    const taxRatePercent = String(input.vatRateBps / BPS_PERCENT_DIVISOR);
    let totalNet = Money.zero(currency);
    let totalTax = Money.zero(currency);

    const lines: FiscalLine[] = input.lines.map((line) => {
      const gross = Money.ofMinor(line.grossMinor, currency);
      const tax = Money.ofMinor(line.taxMinor, currency);
      const net = gross.minus(tax);
      const unitPrice = net.divide(line.quantity);
      totalNet = totalNet.plus(net);
      totalTax = totalTax.plus(tax);
      return {
        id: line.id,
        description: line.description,
        quantity: line.quantity,
        unitCode: "C62",
        unitPrice,
        net,
        tax,
        taxCategory: input.vatRateBps > 0 ? "S" : "Z",
        taxRate: taxRatePercent,
        exemption: null,
        itemCode: { scheme: "EGS", code: line.sku },
      };
    });

    const totalGross = totalNet.plus(totalTax);

    return {
      id: input.id,
      number: input.number,
      kind: FiscalDocumentKind.Simplified,
      issuedAt: input.issuedAt,
      currency,
      seller: {
        kind: PartyKind.Business,
        name: input.sellerName,
        taxId: input.sellerTaxId,
        registration: null,
        address: null,
        endpoint: null,
      },
      buyer: null,
      buyerReference: null,
      lines,
      payments: [{ method: "cash", amount: totalGross }],
      net: totalNet,
      tax: totalTax,
      gross: totalGross,
      original: null,
    };
  }
}
