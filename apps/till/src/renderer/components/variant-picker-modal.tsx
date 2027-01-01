/**
 * Stackra file contract:
 * Purpose: garment size/color variant picker modal with ZPL hang-tag printing via @stackra/peripherals.
 * Boundary: browser presentation only.
 * Runtime: browser
 * Governing contract: ADR 0165; ADR 0253; ADR 0305 (rule 10)
 */
import { useLocale, useMoney } from "@stackra/i18n/react";
import {
  Badge,
  Button,
  Cluster,
  Heading,
  Icon,
  Modal,
  Separator,
  Stack,
  Text,
  toast,
} from "@stackra/ui/react";
import { useState, type ReactElement } from "react";

import { tillFormatters } from "#src/hardware/till-formatters";
import { posClient } from "#src/renderer/api/pos-client";
import type { tillCatalog } from "#src/renderer/data/fashion-catalog";
import { TILL_MESSAGES } from "#src/renderer/i18n/messages";

type GarmentProduct = (typeof tillCatalog.products)[number];
type GarmentVariant = GarmentProduct["variants"][number];

interface VariantPickerModalProps {
  readonly product: GarmentProduct | null;
  readonly onClose: () => void;
  readonly onAdd: (product: GarmentProduct, variant: GarmentVariant) => void;
}

/** Modal for picking garment size/color and printing a ZPL hang-tag. */
export function VariantPickerModal({
  product,
  onClose,
  onAdd,
}: VariantPickerModalProps): ReactElement | null {
  const { locale } = useLocale();
  const money = useMoney();
  const lang = locale === "ar" ? "ar" : "en";
  const m = TILL_MESSAGES[lang];

  const [pickedSku, setPickedSku] = useState<string | null>(null);

  if (!product) return null;
  const selected = product.variants.find((v) => v.sku === pickedSku) ?? product.variants[0];
  if (!selected) return null;

  const sizes = [...new Set(product.variants.map((v) => v.size))];
  const colors = [...new Set(product.variants.map((v) => v.colorEn))];

  const handlePrintTag = async () => {
    const label = tillFormatters.buildGarmentHangTagLabel({
      sku: selected.sku,
      barcode: selected.barcode,
      name: product.nameEn,
      size: selected.size,
      color: selected.colorEn,
      priceFormatted: money(product.priceMinor, product.currency),
    });
    const res = await posClient.invokeBridge("peripherals.label.print", label);
    if (res.ok) {
      toast.success(
        lang === "ar"
          ? `تمت طباعة بطاقة ZPL للرمز ${selected.sku}`
          : `Printed ZPL hang-tag for ${selected.sku}`,
      );
    } else {
      toast.danger(res.error.message);
    }
  };

  return (
    <Modal
      isOpen={Boolean(product)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Stack gap="md">
        <Heading level={3}>{m.variant.title}</Heading>
        <Cluster justify="between" align="center">
          <Stack gap="xs">
            <Text className="font-semibold text-base">
              {lang === "ar" ? product.nameAr : product.nameEn}
            </Text>
            <Text type="caption" tone="muted">
              {`${lang === "ar" ? product.collectionAr : product.collectionEn} · ${selected.sku}`}
            </Text>
          </Stack>
          <Badge tone="accent" variant="soft">
            {money(product.priceMinor, product.currency)}
          </Badge>
        </Cluster>

        <Separator />

        <Stack gap="xs">
          <Text type="small" className="font-medium">
            {m.variant.size}
          </Text>
          <Cluster gap="xs">
            {sizes.map((size) => {
              const candidate =
                product.variants.find((v) => v.size === size && v.colorEn === selected.colorEn) ??
                product.variants.find((v) => v.size === size);
              return (
                <Button
                  key={size}
                  size="sm"
                  variant={selected.size === size ? "primary" : "secondary"}
                  onPress={() => {
                    if (candidate) setPickedSku(candidate.sku);
                  }}
                >
                  {size}
                </Button>
              );
            })}
          </Cluster>
        </Stack>

        <Stack gap="xs">
          <Text type="small" className="font-medium">
            {m.variant.color}
          </Text>
          <Cluster gap="xs">
            {colors.map((colorEn) => {
              const candidate =
                product.variants.find((v) => v.colorEn === colorEn && v.size === selected.size) ??
                product.variants.find((v) => v.colorEn === colorEn);
              if (!candidate) return null;
              return (
                <Button
                  key={colorEn}
                  size="sm"
                  variant={selected.colorEn === colorEn ? "primary" : "secondary"}
                  onPress={() => setPickedSku(candidate.sku)}
                >
                  <span
                    className="inline-block h-3 w-3 border border-foreground/20"
                    style={{ backgroundColor: candidate.colorHex }}
                  />
                  {lang === "ar" ? candidate.colorAr : candidate.colorEn}
                </Button>
              );
            })}
          </Cluster>
        </Stack>

        <Cluster justify="between" align="center" className="bg-surface-secondary px-3 py-2">
          <Text type="caption" tone="muted">{`EAN-13: ${selected.barcode}`}</Text>
          <Badge tone={selected.stock > 2 ? "success" : "warning"} variant="soft">
            {`${selected.stock} ${m.variant.inStock}`}
          </Badge>
        </Cluster>

        <Cluster justify="between" gap="sm">
          <Button variant="secondary" onPress={() => void handlePrintTag()}>
            <Icon name="tag" size="sm" />
            {m.variant.printTag}
          </Button>
          <Button
            variant="primary"
            onPress={() => {
              onAdd(product, selected);
              onClose();
            }}
          >
            <Icon name="plus" size="sm" />
            {m.variant.addToBasket}
          </Button>
        </Cluster>
      </Stack>
    </Modal>
  );
}
