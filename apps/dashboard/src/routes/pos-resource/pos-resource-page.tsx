/**
 * Stackra file contract:
 * Purpose: generic Stackra Panel + SDUI page for any of the 30 POS services (and Integrations).
 * Boundary: presentation and action delegation only; no raw HeroUI imports.
 * Runtime: browser
 * Governing contract: ADR 0164; ADR 0307 (rules 1 to 13); ADR 0110 (decision 6); ADR 0165.
 */
import { useQueryClient } from "@stackra/clients/react";
import { DocumentRenderer } from "@stackra/experience/react";
import type { I18nKey } from "@stackra/i18n";
import { useLocale, useTranslation } from "@stackra/i18n/react";
import { ActionRunStatus, ResourceListPage, useActionRunner } from "@stackra/panel/react";
import { Alert, Button, Card, Heading, Text, TextField, toast } from "@stackra/ui/react";
import { useMemo, useState, type ReactElement } from "react";
import { useNavigate } from "react-router";

import type { PosResourcePageProps } from "#src/routes/pos-resource/pos-resource-page.props";

/** Renders one POS service module via `@stackra/panel`'s `ResourceListPage` and `@stackra/experience` SDUI. */
export function PosResourcePage({ service }: PosResourcePageProps): ReactElement {
  const { locale } = useLocale();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const runAction = useActionRunner();
  const queryClient = useQueryClient();
  const isArabic = locale.startsWith("ar");

  const [showCreate, setShowCreate] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const field of service.createFields ?? []) {
      initial[field.key] = field.defaultValue ?? "";
    }
    return initial;
  });
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const briefingDoc = useMemo(() => {
    if (!service.sduiBriefing) return null;
    return [
      {
        block: "organza.property_panel",
        props: {
          title: isArabic ? service.sduiBriefing.eyebrowAr : service.sduiBriefing.eyebrowEn,
          subtitle: isArabic ? service.descriptionAr : service.descriptionEn,
          items: service.sduiBriefing.metrics.map((m) => ({
            label: isArabic ? m.labelAr : m.labelEn,
            value: m.value,
          })),
        },
      },
    ];
  }, [isArabic, service]);

  async function handleCreate(): Promise<void> {
    if (!service.createAction) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const payload: Record<string, unknown> = {};
      for (const field of service.createFields ?? []) {
        const raw = formValues[field.key] ?? "";
        if (field.required && raw.trim() === "") {
          setSubmitError(`${field.label} is required.`);
          setSubmitting(false);
          return;
        }
        payload[field.key] = /^d+$/.test(raw.trim()) ? Number(raw.trim()) : raw.trim();
      }
      const outcome = await runAction(service.createAction, payload);
      if (outcome.status === ActionRunStatus.Done) {
        toast.success(isArabic ? "تم التنفيذ بنجاح" : "Saved successfully");
        setShowCreate(false);
        await queryClient.invalidate(service.listQuery);
      } else if (outcome.status === ActionRunStatus.Refused) {
        setSubmitError(isArabic ? "رفض الخادم الطلب." : "The POS API refused the request.");
      }
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Action failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <Text tone="muted">{isArabic ? service.descriptionAr : service.descriptionEn}</Text>
        {service.createAction && service.createFields ? (
          <div className="pt-2">
            <Button
              size="sm"
              variant={showCreate ? "ghost" : "primary"}
              onPress={() => setShowCreate((open) => !open)}
            >
              {showCreate
                ? t("dashboard::common.cancel" as I18nKey)
                : isArabic
                  ? (service.createLabelAr ?? t("dashboard::common.create" as I18nKey))
                  : (service.createLabelEn ?? t("dashboard::common.create" as I18nKey))}
            </Button>
          </div>
        ) : null}
      </div>

      {showCreate && service.createFields ? (
        <Card>
          <div className="flex flex-col gap-4 p-5">
            <Heading level={3}>
              {isArabic
                ? (service.createLabelAr ?? t("dashboard::common.create" as I18nKey))
                : (service.createLabelEn ?? t("dashboard::common.create" as I18nKey))}
            </Heading>
            {submitError ? <Alert tone="danger" title="Error" description={submitError} /> : null}
            <div className="grid gap-4 sm:grid-cols-2">
              {service.createFields.map((field) => (
                <TextField
                  key={field.key}
                  label={field.label}
                  isRequired={field.required ?? false}
                  placeholder={field.placeholder}
                  value={formValues[field.key] ?? ""}
                  onChange={(value) =>
                    setFormValues((prev) => ({
                      ...prev,
                      [field.key]: value,
                    }))
                  }
                />
              ))}
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="primary" isDisabled={submitting} onPress={() => void handleCreate()}>
                {t("dashboard::common.save" as I18nKey)}
              </Button>
              <Button size="sm" variant="ghost" onPress={() => setShowCreate(false)}>
                {t("dashboard::common.cancel" as I18nKey)}
              </Button>
            </div>
          </div>
        </Card>
      ) : null}

      {briefingDoc ? (
        <DocumentRenderer
          document={briefingDoc}
          onNavigate={(href) => {
            void navigate(href);
          }}
        />
      ) : null}

      <ResourceListPage resource={service.routes} />
    </div>
  );
}
