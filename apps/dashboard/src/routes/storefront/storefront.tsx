/**
 * Stackra file contract:
 * Purpose: Publish the selected shop, manage custom domains, and review pickup requests.
 * Boundary: authenticated merchant view. Cloudflare credentials remain in the Worker.
 * Runtime: browser
 * Governing contract: ADR 0165, ADR 0294
 */
import { useLocale } from "@stackra/i18n/react";
import { Alert, Button, Card, Heading, Text, TextField } from "@stackra/ui/react";
import { useCallback, useEffect, useState, type ReactElement } from "react";

import { storefrontApi } from "#src/functions/storefront-api.function";
import type { ShopSettings } from "./shop-settings.type";
import type { DomainList } from "./domain-list.type";
import type { Pickup } from "./pickup.type";
/** Only show data for the selected store and use its POS currency. */
export function Storefront(): ReactElement {
  const { locale } = useLocale();
  const tr = (en: string, ar: string) => (locale.startsWith("ar") ? ar : en);
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [domains, setDomains] = useState<DomainList | null>(null);
  const [orders, setOrders] = useState<Pickup[] | null>(null);
  const [slug, setSlug] = useState("");
  const [host, setHost] = useState("");
  const [errorCode, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [saved, setSaved] = useState(false);
  const load = useCallback((active: () => boolean) => {
    return storefrontApi<ShopSettings>("shop")
      .then(async (data) => {
        if (!active()) return;
        setSettings(data);
        setSlug(data.shop?.slug ?? "");
        if (!data.shop) return;
        const [hosts, queue] = await Promise.allSettled([
          storefrontApi<DomainList>("domains", data.store.id),
          storefrontApi<{ orders: Pickup[] }>("orders", data.store.id),
        ]);
        if (!active()) return;
        if (hosts.status === "fulfilled") setDomains(hosts.value);
        if (queue.status === "fulfilled") setOrders(queue.value.orders);
      })
      .catch(() => {
        if (active()) setError("load");
      })
      .finally(() => {
        if (active()) setBusy(false);
      });
  }, []);
  useEffect(() => {
    let active = true;
    void load(() => active);
    return () => {
      active = false;
    };
  }, [load]);
  function refresh() {
    setBusy(true);
    setError("");
    setSettings(null);
    setOrders(null);
    setDomains(null);
    setHost("");
    return load(() => true);
  }

  async function run(action: () => Promise<boolean>) {
    if (!settings || busy) return;
    setError("");
    setSaved(false);
    setBusy(true);
    try {
      if ((await action()) !== false) setSaved(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : "failed");
    } finally {
      setBusy(false);
    }
  }
  const save = (published: boolean) =>
    run(async () => {
      if (!settings) return false;
      if (
        !published &&
        !window.confirm(tr("Hide this shop from customers?", "هل تريد إخفاء هذا المتجر عن العملاء؟"))
      )
        return false;
      const storeId = settings.store.id;
      await storefrontApi("shop", storeId, {
        storeId,
        slug,
        currency: settings.currency,
        published,
      });
      await refresh();
      return true;
    });
  const manage = (action: "connect" | "verify" | "disconnect", hostname: string) =>
    run(async () => {
      if (
        action === "disconnect" &&
        !window.confirm(tr("Disconnect this domain?", "هل تريد فصل هذا النطاق؟") + " " + hostname)
      )
        return false;
      setDomains(
        await storefrontApi<DomainList>("domains", settings?.store.id, { action, hostname }),
      );
      if (action === "connect") setHost("");
      return true;
    });
  const update = (id: string, status: Exclude<Pickup["status"], "received">) =>
    run(async () => {
      if (
        status !== "ready" &&
        !window.confirm(
          status === "collected"
            ? tr(
                "Payment recorded separately at the till and order handed over?",
                "هل تم تسجيل الدفع في الصندوق وتسليم الطلب؟",
              )
            : tr("Decline this pickup?", "هل تريد رفض هذا الطلب؟"),
        )
      )
        return false;
      const result = await storefrontApi<Pick<Pickup, "id" | "status">>(
        "orders",
        settings?.store.id,
        { id, status },
      );
      setOrders(
        (prev) =>
          prev?.map((item) =>
            item.id === result.id ? { ...item, status: result.status } : item,
          ) ?? null,
      );
      return true;
    });
  const shop = settings?.shop;
  const unavailable = tr(
    "Unable to load. Refresh to try again.",
    "تعذّر التحميل. حدّث الصفحة للمحاولة مجدداً.",
  );
  const message =
    errorCode === "load" || errorCode === "401" || errorCode === "403"
      ? tr(
          "Sign in with store management access and select a store on Overview, then refresh.",
          "سجّل الدخول بصلاحية إدارة المتجر واختر فرعاً من النظرة العامة ثم حدّث الصفحة.",
        )
      : errorCode === "409"
        ? tr(
            "This address is unavailable or the record changed. Refresh before trying again.",
            "العنوان غير متاح أو تم تغيير السجل. حدّث الصفحة قبل المحاولة مجدداً.",
          )
        : errorCode === "400"
          ? tr(
              "Check the address. Enter only a name, without a URL or path.",
              "تحقق من العنوان. اكتب الاسم فقط دون رابط أو مسار.",
            )
          : tr(
              "We could not confirm this change. Refresh to check its status.",
              "تعذّر تأكيد التغيير. حدّث الصفحة للتحقق من حالته.",
            );
  return (
    <div className="mx-auto grid max-w-5xl gap-5 p-5" aria-busy={busy}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Heading level={1}>{tr("Online store", "المتجر الإلكتروني")}</Heading>
        <Button
          variant="secondary"
          isDisabled={busy}
          onPress={() => {
            setSaved(false);
            void refresh();
          }}
        >
          {busy ? tr("Loading…", "جارٍ التحميل…") : tr("Refresh", "تحديث")}
        </Button>
      </div>
      {errorCode ? (
        <Alert tone="danger" title={message} />
      ) : saved && !busy ? (
        <Alert tone="success" title={tr("Changes saved", "تم حفظ التغييرات")} />
      ) : null}
      {settings && (
        <Card>
          <div className="grid gap-4 p-5">
            <Heading level={2}>
              {settings.store.name} · {settings.currency}
            </Heading>
            {shop ? (
              <Text>
                <bdi>{`${shop.slug}.figentra.store`}</bdi> ·{" "}
                {shop.published ? tr("Published", "منشور") : tr("Unpublished", "غير منشور")}
              </Text>
            ) : (
              <>
                <TextField
                  label={tr("Permanent store address", "عنوان المتجر الدائم")}
                  value={slug}
                  onChange={(value) => setSlug(value.trim().toLowerCase())}
                  placeholder="my-shop"
                />
                <Text tone="muted">
                  <bdi>{`${slug || "my-shop"}.figentra.store`}</bdi>
                </Text>
              </>
            )}
            <Text>
              {tr(
                "Publishing synchronizes active, in-stock items from the selected store. Sync again after catalog changes.",
                "ينقل النشر المنتجات النشطة المتاحة من الفرع المحدد. أعد المزامنة عند تغيير الكتالوج.",
              )}
            </Text>
            <div className="flex flex-wrap gap-2">
              <Button isDisabled={busy || !slug} onPress={() => void save(true)}>
                {shop?.published
                  ? tr("Sync catalog", "مزامنة الكتالوج")
                  : tr("Publish store", "نشر المتجر")}
              </Button>
              {shop?.published ? (
                <Button variant="secondary" isDisabled={busy} onPress={() => void save(false)}>
                  {tr("Unpublish", "إلغاء النشر")}
                </Button>
              ) : null}
            </div>
          </div>
        </Card>
      )}
      {shop && (
        <>
          <Card>
            <div className="grid gap-4 p-5">
              <Heading level={2}>{tr("Custom domains", "النطاقات المخصصة")}</Heading>
              {!domains ? (
                <Text>{busy ? "…" : unavailable}</Text>
              ) : (
                <>
                  {domains.configured ? (
                    <div className="flex flex-wrap items-end gap-3">
                      <TextField
                        label={tr("Domain name", "اسم النطاق")}
                        value={host}
                        onChange={setHost}
                        placeholder="www.example.com"
                      />
                      <Button
                        isDisabled={busy || !host.trim()}
                        onPress={() => void manage("connect", host.trim())}
                      >
                        {tr("Connect", "ربط")}
                      </Button>
                    </div>
                  ) : (
                    <Text>
                      {tr(
                        "Custom domains await provider setup. Your default address is unchanged.",
                        "النطاقات المخصصة بانتظار إعداد المزود. لم يتغير العنوان الافتراضي.",
                      )}
                    </Text>
                  )}
                  {domains.domains.map((d) => (
                    <div key={d.hostname} className="grid gap-2 border-t border-default pt-4">
                      <Heading level={3}>
                        <bdi>{d.hostname}</bdi>
                      </Heading>
                      <Text>
                        {
                          {
                            active: tr("Verified · SSL active", "تم التحقق · الشهادة نشطة"),
                            unverified: tr(
                              "Add DNS records and verify within 24 hours.",
                              "أضف سجلات DNS وتحقق خلال ٢٤ ساعة.",
                            ),
                            pending: tr(
                              "Awaiting DNS or certificate activation",
                              "بانتظار تفعيل النطاق أو الشهادة",
                            ),
                            removing: tr(
                              "Disconnected locally. Retry removal.",
                              "تم الفصل محلياً. أعد محاولة الإزالة.",
                            ),
                          }[d.state]
                        }
                      </Text>
                      {d.state !== "removing" && (
                        <>
                          <Text tone="muted">
                            {tr(
                              "Keep both DNS records in place. Use DNS only for the CNAME.",
                              "احتفظ بالسجلين واستخدم وضع DNS فقط لسجل CNAME.",
                            )}
                          </Text>
                          <code dir="ltr" className="break-all">
                            {`TXT ${d.txtName} → ${d.txtValue}`}
                          </code>
                          {domains.cname && (
                            <code dir="ltr" className="break-all">
                              {`CNAME ${d.hostname} → ${domains.cname}`}
                            </code>
                          )}
                        </>
                      )}
                      <div className="flex flex-wrap gap-2">
                        {d.state !== "removing" && (
                          <Button
                            variant="secondary"
                            isDisabled={busy || !domains.configured}
                            onPress={() => void manage("verify", d.hostname)}
                          >
                            {tr("Verify DNS", "تحقق من DNS")}
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          isDisabled={busy}
                          onPress={() => void manage("disconnect", d.hostname)}
                        >
                          {tr("Disconnect", "فصل النطاق")}
                        </Button>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </Card>
          <Card>
            <div className="grid gap-4 p-5">
              <Heading level={2}>{tr("Pickup requests", "طلبات الاستلام")}</Heading>
              <Text tone="muted">
                {tr(
                  "Check stock and record payment at the till. Updating pickup status does not record a sale.",
                  "تحقق من المخزون وسجل الدفع في الصندوق. تحديث حالة الاستلام لا يسجل عملية بيع.",
                )}
              </Text>
              {!orders ? (
                <Text>{busy ? "…" : unavailable}</Text>
              ) : orders.length === 0 ? (
                <Text>{tr("No requests yet.", "لا توجد طلبات بعد.")}</Text>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="grid gap-2 border-t border-default pt-4">
                    <strong>
                      {
                        {
                          received: tr("Received", "تم الاستلام"),
                          ready: tr("Ready", "جاهز"),
                          collected: tr("Collected", "تم التسليم"),
                          declined: tr("Declined", "مرفوض"),
                        }[order.status]
                      }{" "}
                      · {new Date(order.created_at * 1000).toLocaleString(locale)}
                    </strong>
                    <code dir="ltr" className="break-all">
                      {order.id}
                    </code>
                    {order.lines.map((line) => (
                      <Text key={line.sku}>
                        {line.quantity} × {line.name} · <bdi>{line.sku}</bdi>
                      </Text>
                    ))}
                    <strong>
                      {new Intl.NumberFormat(locale, {
                        style: "currency",
                        currency: order.currency,
                      }).format(order.total_minor / 100)}
                    </strong>
                    <div className="flex flex-wrap gap-2">
                      {order.status === "received" && (
                        <Button isDisabled={busy} onPress={() => void update(order.id, "ready")}>
                          {tr("Ready for pickup", "جاهز للاستلام")}
                        </Button>
                      )}
                      {order.status === "ready" && (
                        <Button
                          isDisabled={busy}
                          onPress={() => void update(order.id, "collected")}
                        >
                          {tr("Mark collected", "تأكيد التسليم")}
                        </Button>
                      )}
                      {(order.status === "ready" || order.status === "received") && (
                        <Button
                          variant="secondary"
                          isDisabled={busy}
                          onPress={() => void update(order.id, "declined")}
                        >
                          {tr("Decline", "رفض")}
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
