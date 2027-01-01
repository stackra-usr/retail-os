/**
 * Stackra file contract:
 * Purpose: Organza fashion catalog, size/color variant matrix, promotions and staff roster for the till.
 * Boundary: static fallback catalog used alongside the POS API at https://api.figentra.store/pos.
 * Runtime: isomorphic
 * Governing contract: ADR 0305 (rule 10)
 */
interface GarmentVariant {
  readonly sku: string;
  readonly barcode: string;
  readonly size: string;
  readonly colorEn: string;
  readonly colorAr: string;
  readonly colorHex: string;
  readonly stock: number;
}

interface GarmentProduct {
  readonly id: string;
  readonly category: "couture" | "outerwear" | "dresses" | "accessories";
  readonly nameEn: string;
  readonly nameAr: string;
  readonly collectionEn: string;
  readonly collectionAr: string;
  readonly priceMinor: number;
  readonly currency: "SAR";
  readonly variants: readonly GarmentVariant[];
}

interface StaffMember {
  readonly id: string;
  readonly nameEn: string;
  readonly nameAr: string;
  readonly roleEn: string;
  readonly roleAr: string;
  readonly pin: string;
}

interface PromoRule {
  readonly code: string;
  readonly labelEn: string;
  readonly labelAr: string;
  readonly percentOff: number;
}

const staffRoster: readonly [StaffMember, ...StaffMember[]] = [
  {
    id: "staff-layla",
    nameEn: "Layla Al-Harbi",
    nameAr: "ليلى الحربي",
    roleEn: "Lead Cashier",
    roleAr: "رئيسة الكاشير",
    pin: "1234",
  },
  {
    id: "staff-omar",
    nameEn: "Omar Mansour",
    nameAr: "عمر منصور",
    roleEn: "Boutique Manager",
    roleAr: "مدير البوتيك",
    pin: "5678",
  },
];

const promoRules: readonly [PromoRule, ...PromoRule[]] = [
  {
    code: "SEASON15",
    labelEn: "AW27 Couture 15% Off",
    labelAr: "خصم موسم خريف وشتاء 15%",
    percentOff: 15,
  },
  {
    code: "VIP20",
    labelEn: "Organza Private Client 20%",
    labelAr: "عملاء أورجانزا المميزون 20%",
    percentOff: 20,
  },
  { code: "STAFF10", labelEn: "Atelier Staff 10%", labelAr: "خصم الفريق 10%", percentOff: 10 },
];

const products: readonly [GarmentProduct, ...GarmentProduct[]] = [
  {
    id: "prod-silk-abaya",
    category: "couture",
    nameEn: "Shot-Organza Silk Abaya",
    nameAr: "عباءة أورجانزا حرير مطرزة",
    collectionEn: "AW27 Couture",
    collectionAr: "كوتور خريف وشتاء 27",
    priceMinor: 145_000,
    currency: "SAR",
    variants: [
      {
        sku: "ORG-ABY-BG-S",
        barcode: "6281001000011",
        size: "S",
        colorEn: "Burgundy",
        colorAr: "عنابي",
        colorHex: "#6B1D35",
        stock: 4,
      },
      {
        sku: "ORG-ABY-BG-M",
        barcode: "6281001000028",
        size: "M",
        colorEn: "Burgundy",
        colorAr: "عنابي",
        colorHex: "#6B1D35",
        stock: 6,
      },
      {
        sku: "ORG-ABY-IK-M",
        barcode: "6281001000035",
        size: "M",
        colorEn: "Ink",
        colorAr: "حبر داكن",
        colorHex: "#17130F",
        stock: 5,
      },
      {
        sku: "ORG-ABY-IV-L",
        barcode: "6281001000042",
        size: "L",
        colorEn: "Ivory",
        colorAr: "عاجي",
        colorHex: "#F7F2EA",
        stock: 3,
      },
    ],
  },
  {
    id: "prod-linen-blazer",
    category: "outerwear",
    nameEn: "Double-Breasted Linen Blazer",
    nameAr: "بليزر كتان مزدوج الصدر",
    collectionEn: "Tailoring",
    collectionAr: "التفصيل الكلاسيكي",
    priceMinor: 89_000,
    currency: "SAR",
    variants: [
      {
        sku: "ORG-BLZ-IV-XS",
        barcode: "6281001000110",
        size: "XS",
        colorEn: "Ivory",
        colorAr: "عاجي",
        colorHex: "#F7F2EA",
        stock: 3,
      },
      {
        sku: "ORG-BLZ-IV-S",
        barcode: "6281001000127",
        size: "S",
        colorEn: "Ivory",
        colorAr: "عاجي",
        colorHex: "#F7F2EA",
        stock: 7,
      },
      {
        sku: "ORG-BLZ-SD-M",
        barcode: "6281001000134",
        size: "M",
        colorEn: "Sand",
        colorAr: "رملي",
        colorHex: "#D4C5B0",
        stock: 5,
      },
      {
        sku: "ORG-BLZ-IK-L",
        barcode: "6281001000141",
        size: "L",
        colorEn: "Ink",
        colorAr: "حبر داكن",
        colorHex: "#17130F",
        stock: 2,
      },
    ],
  },
  {
    id: "prod-pleated-gown",
    category: "dresses",
    nameEn: "Pleated Silk Evening Gown",
    nameAr: "فستان سهرة حرير بطيّات",
    collectionEn: "Evening",
    collectionAr: "مجموعة السهرة",
    priceMinor: 215_000,
    currency: "SAR",
    variants: [
      {
        sku: "ORG-GWN-BG-S",
        barcode: "6281001000219",
        size: "S",
        colorEn: "Burgundy",
        colorAr: "عنابي",
        colorHex: "#6B1D35",
        stock: 2,
      },
      {
        sku: "ORG-GWN-EM-M",
        barcode: "6281001000226",
        size: "M",
        colorEn: "Emerald",
        colorAr: "زمردي",
        colorHex: "#1B4D3E",
        stock: 3,
      },
      {
        sku: "ORG-GWN-CH-L",
        barcode: "6281001000233",
        size: "L",
        colorEn: "Champagne",
        colorAr: "شامبين",
        colorHex: "#E8D7BE",
        stock: 4,
      },
    ],
  },
  {
    id: "prod-cashmere-shawl",
    category: "accessories",
    nameEn: "Hand-Loomed Cashmere Shawl",
    nameAr: "شال كشمير منسوج يدوياً",
    collectionEn: "Atelier Essentials",
    collectionAr: "أساسيات الأتيليه",
    priceMinor: 54_000,
    currency: "SAR",
    variants: [
      {
        sku: "ORG-SHW-IV-OS",
        barcode: "6281001000318",
        size: "OS",
        colorEn: "Ivory",
        colorAr: "عاجي",
        colorHex: "#F7F2EA",
        stock: 12,
      },
      {
        sku: "ORG-SHW-BG-OS",
        barcode: "6281001000325",
        size: "OS",
        colorEn: "Burgundy",
        colorAr: "عنابي",
        colorHex: "#6B1D35",
        stock: 9,
      },
      {
        sku: "ORG-SHW-IK-OS",
        barcode: "6281001000332",
        size: "OS",
        colorEn: "Ink",
        colorAr: "حبر داكن",
        colorHex: "#17130F",
        stock: 8,
      },
    ],
  },
  {
    id: "prod-draped-kaftan",
    category: "couture",
    nameEn: "Draped Crepe Kaftan",
    nameAr: "قفطان كريب منسدل",
    collectionEn: "AW27 Couture",
    collectionAr: "كوتور خريف وشتاء 27",
    priceMinor: 128_000,
    currency: "SAR",
    variants: [
      {
        sku: "ORG-KFT-CH-S",
        barcode: "6281001000417",
        size: "S",
        colorEn: "Champagne",
        colorAr: "شامبين",
        colorHex: "#E8D7BE",
        stock: 5,
      },
      {
        sku: "ORG-KFT-BG-M",
        barcode: "6281001000424",
        size: "M",
        colorEn: "Burgundy",
        colorAr: "عنابي",
        colorHex: "#6B1D35",
        stock: 4,
      },
      {
        sku: "ORG-KFT-IK-XL",
        barcode: "6281001000431",
        size: "XL",
        colorEn: "Ink",
        colorAr: "حبر داكن",
        colorHex: "#17130F",
        stock: 3,
      },
    ],
  },
  {
    id: "prod-leather-clutch",
    category: "accessories",
    nameEn: "Sculpted Calfskin Clutch",
    nameAr: "حقيبة سهرة جلد طبيعي",
    collectionEn: "Leather Goods",
    collectionAr: "الجلديات الفاخرة",
    priceMinor: 68_000,
    currency: "SAR",
    variants: [
      {
        sku: "ORG-CLT-IK-OS",
        barcode: "6281001000516",
        size: "OS",
        colorEn: "Ink",
        colorAr: "حبر داكن",
        colorHex: "#17130F",
        stock: 6,
      },
      {
        sku: "ORG-CLT-BG-OS",
        barcode: "6281001000523",
        size: "OS",
        colorEn: "Burgundy",
        colorAr: "عنابي",
        colorHex: "#6B1D35",
        stock: 5,
      },
    ],
  },
];

function findVariantByCode(
  code: string,
): { product: GarmentProduct; variant: GarmentVariant } | null {
  const q = code.trim().toLowerCase();
  if (!q) return null;
  for (const product of products) {
    for (const variant of product.variants) {
      if (variant.barcode.toLowerCase() === q || variant.sku.toLowerCase() === q) {
        return { product, variant };
      }
    }
  }
  return null;
}

/** Organza fashion catalog, promotions, staff roster and lookup helpers. */
export const tillCatalog = {
  staffRoster,
  promoRules,
  products,
  findVariantByCode,
} as const;
