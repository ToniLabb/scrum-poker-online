"use client";

import { Settings2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCookieConsent } from "@/hooks/use-cookie-consent";
import { Button } from "@/components/ui/button";

export function CookieConsent() {
  const t = useTranslations("Cookies");
  const consent = useCookieConsent();
  if (!consent.visible) return null;

  return (
    <div className="fixed inset-x-4 bottom-4 z-[100] mx-auto max-w-3xl rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5 shadow-2xl backdrop-blur-xl sm:p-6">
      <div className="flex items-start gap-4">
        <Settings2 className="mt-1 size-5 shrink-0 text-[var(--accent-strong)]" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold">{t("title")}</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                {t("description")}{" "}
                <Link className="underline" href="/cookies">
                  {t("policy")}
                </Link>
              </p>
            </div>
            {consent.hasDecision && (
              <button aria-label={t("close")} onClick={() => consent.setVisible(false)} type="button">
                <X className="size-5" />
              </button>
            )}
          </div>

          {consent.settings && (
            <div className="mt-5 grid gap-3">
              <ConsentOption checked disabled label={t("necessary")} description={t("necessaryBody")} />
              <ConsentOption
                checked={consent.analytics}
                label={t("analytics")}
                description={t("analyticsBody")}
                onChange={consent.setAnalytics}
              />
              <ConsentOption
                checked={consent.marketing}
                label={t("marketing")}
                description={t("marketingBody")}
                onChange={consent.setMarketing}
              />
            </div>
          )}

          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            <Button variant="secondary" onClick={() => consent.save(false, false)}>
              {t("reject")}
            </Button>
            {consent.settings ? (
              <Button variant="secondary" onClick={() => consent.save(consent.analytics, consent.marketing)}>
                {t("save")}
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => consent.setSettings(true)}>
                {t("customize")}
              </Button>
            )}
            <Button onClick={() => consent.save(true, true)}>{t("accept")}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ConsentOption({
  checked,
  disabled,
  label,
  description,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  label: string;
  description: string;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-4 rounded-xl border border-[var(--border)] bg-[var(--subtle)] p-3">
      <span className="min-w-0 flex-1">
        <b className="block text-sm">{label}</b>
        <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">{description}</span>
      </span>
      <input
        checked={checked}
        className="size-5 accent-indigo-500"
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.checked)}
        type="checkbox"
      />
    </label>
  );
}
