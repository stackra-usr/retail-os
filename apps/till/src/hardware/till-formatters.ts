/**
 * Stackra file contract:
 * Purpose: isomorphic POS formatting and barcode decoding helpers built on @stackra/peripherals
 *          (parseGs1ElementString, parseEmbeddedBarcode, EmbeddedValue, LabelFormat).
 * Boundary: isomorphic — safe in both Electron main process and browser renderer with zero Node imports.
 * Runtime: isomorphic
 * Governing contract: ADR 0253; ADR 0305 (rule 10); ADR 0339
 */
import { EmbeddedValue, parseEmbeddedBarcode, parseGs1ElementString } from "@stackra/peripherals";
import { LabelFormat } from "@stackra/peripherals/contracts";
import type { Label } from "@stackra/peripherals/contracts";

interface ParsedTillBarcode {
  readonly raw: string;
  readonly kind: "plain" | "gs1" | "embedded";
  readonly skuOrGtin: string;
  readonly weightGrams?: number;
  readonly priceMinor?: number;
  readonly lot?: string;
}

interface ReceiptLinesInput {
  readonly orderId: string;
  readonly storeName: string;
  readonly cashierName: string;
  readonly timestamp: string;
  readonly locale: "en" | "ar";
  readonly currency: string;
  readonly items: readonly {
    readonly name: string;
    readonly variant: string;
    readonly qty: number;
    readonly lineTotal: string;
  }[];
  readonly subtotal: string;
  readonly discount?: string;
  readonly vat: string;
  readonly total: string;
  readonly payments: readonly { readonly method: string; readonly amount: string }[];
  readonly change?: string;
}

interface HangTagInput {
  readonly sku: string;
  readonly barcode: string;
  readonly name: string;
  readonly size: string;
  readonly color: string;
  readonly priceFormatted: string;
  readonly copies?: number;
}

function decodeTillBarcode(rawCode: string): ParsedTillBarcode {
  const raw = rawCode.trim();
  if (raw === "") {
    return { raw, kind: "plain", skuOrGtin: "" };
  }

  const gs1 = parseGs1ElementString(raw);
  if (gs1 !== null && gs1.gtin !== null) {
    const lot = gs1.elements["10"];
    return {
      raw,
      kind: "gs1",
      skuOrGtin: gs1.gtin,
      ...(lot !== undefined ? { lot } : {}),
    };
  }

  const embedded = parseEmbeddedBarcode(raw, [
    {
      prefix: "20",
      length: 13,
      itemStart: 2,
      itemLength: 5,
      valueStart: 7,
      valueLength: 5,
      kind: EmbeddedValue.Price,
      decimals: 2,
      unit: "SAR",
    },
    {
      prefix: "21",
      length: 13,
      itemStart: 2,
      itemLength: 5,
      valueStart: 7,
      valueLength: 5,
      kind: EmbeddedValue.Weight,
      decimals: 3,
      unit: "kg",
    },
  ] as never);
  if (embedded !== null) {
    const numericVal = Number(embedded.value);
    return {
      raw,
      kind: "embedded",
      skuOrGtin: embedded.itemCode,
      ...(embedded.kind === EmbeddedValue.Weight && Number.isFinite(numericVal)
        ? { weightGrams: Math.round(numericVal * 1000) }
        : {}),
      ...(embedded.kind === EmbeddedValue.Price && Number.isFinite(numericVal)
        ? { priceMinor: Math.round(numericVal * 100) }
        : {}),
    };
  }

  return { raw, kind: "plain", skuOrGtin: raw };
}

function buildOrganzaReceiptLines(input: ReceiptLinesInput): string[] {
  const sep = "--------------------------------";
  const lines: string[] = [
    "          O R G A N Z A         ",
    input.locale === "ar"
      ? "      أورجانزا — لكل قطعة حكاية  "
      : "        Know every piece.       ",
    sep,
    input.locale === "ar" ? `المتجر: ${input.storeName}` : `Store: ${input.storeName}`,
    input.locale === "ar" ? `الكاشير: ${input.cashierName}` : `Cashier: ${input.cashierName}`,
    input.locale === "ar" ? `الطلب: ${input.orderId}` : `Order: ${input.orderId}`,
    input.timestamp,
    sep,
  ];
  for (const item of input.items) {
    lines.push(`${item.qty}x ${item.name}`);
    lines.push(`   ${item.variant}  ${item.lineTotal}`);
  }
  lines.push(sep);
  lines.push(
    input.locale === "ar"
      ? `المجموع الفرعي: ${input.subtotal}`
      : `Subtotal:       ${input.subtotal}`,
  );
  if (input.discount) {
    lines.push(
      input.locale === "ar"
        ? `الخصم:         -${input.discount}`
        : `Discount:      -${input.discount}`,
    );
  }
  lines.push(
    input.locale === "ar" ? `ضريبة القيمة (15%): ${input.vat}` : `VAT (15%):      ${input.vat}`,
  );
  lines.push(
    input.locale === "ar" ? `الإجمالي:       ${input.total}` : `TOTAL:          ${input.total}`,
  );
  lines.push(sep);
  for (const p of input.payments) {
    lines.push(`${p.method}: ${p.amount}`);
  }
  if (input.change) {
    lines.push(
      input.locale === "ar" ? `الباقي:         ${input.change}` : `Change:         ${input.change}`,
    );
  }
  lines.push(sep);
  lines.push(
    input.locale === "ar" ? "الاستبدال والاسترجاع خلال 14 يوماً" : "Returns & exchanges within 14 days",
  );
  lines.push(
    input.locale === "ar" ? "شكراً لتسوقكم من أورجانزا" : "Thank you for shopping at Organza",
  );
  return lines;
}

function buildGarmentHangTagLabel(input: HangTagInput): Label {
  const zpl = [
    "^XA",
    "^CF0,28",
    "^FO30,24^FDORGANZA^FS",
    "^CF0,22",
    `^FO30,62^FD${input.name.slice(0, 28)}^FS`,
    `^FO30,94^FD${input.size} / ${input.color}  ${input.sku}^FS`,
    "^CF0,30",
    `^FO30,130^FD${input.priceFormatted}^FS`,
    `^FO30,175^BY2,2,60^BCN,,Y,N^FD${input.barcode}^FS`,
    "^XZ",
  ].join("\n");

  return {
    jobId: `tag-${input.sku}-${Date.now()}`,
    copies: input.copies ?? 1,
    format: LabelFormat.Zpl,
    zpl,
  };
}

/** Isomorphic POS barcode decoding and ESC/POS / ZPL formatting helpers. */
export const tillFormatters = {
  decodeTillBarcode,
  buildOrganzaReceiptLines,
  buildGarmentHangTagLabel,
} as const;
