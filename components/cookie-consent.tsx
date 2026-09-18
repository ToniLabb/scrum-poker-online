"use client";

import { useEffect, useState } from "react";
import { Settings2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

const CONSENT_KEY = "scrum-poker-cookie-consent";
export const OPEN_COOKIE_SETTINGS_EVENT = "scrum-poker:open-cookie-settings";

type Consent = {
  version: 1;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
};

function persistConsent(analytics: boolean, marketing: boolean) {
  const consent: Consent = {
    version: 1,
    necessary: true,
    analytics,
    marketing,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
  window.dispatchEvent(new CustomEvent("scrum-poker:cookie-consent-changed", { detail: consent }));
}

export function CookieConsent() {
  const t = useTranslations("Cookies");
  const [visible, setVisible] = useState(false);
  const [settings, setSettings] = useState(false);
  const [hasDecision, setHasDecision] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (!saved) setVisible(true);
      else {
        setHasDecision(true);
        try {
          const consent = JSON.parse(saved) as Consent;
          setAnalytics(Boolean(consent.analytics));
          setMarketing(Boolean(consent.marketing));
        } catch {
          setVisible(true);
        }
      }
    }, 0);

    const open = () => {
      setSettings(true);
      setVisible(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
    };
  }, []);

  function save(nextAnalytics: boolean, nextMarketing: boolean) {
    persistConsent(nextAnalytics, nextMarketing);
    setHasDecision(true);
    setAnalytics(nextAnalytics);
    setMarketing(nextMarketing);
    setVisible(false);
    setSettings(false);
  }

  if (!visible) return null;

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
            {hasDecision && (
              <button aria-label={t("close")} onClick={() => setVisible(false)} type="button">
                <X className="size-5" />
              </button>
            )}
          </div>

          {settings && (
            <div className="mt-5 grid gap-3">
              <ConsentOption checked disabled label={t("necessary")} description={t("necessaryBody")} />
              <ConsentOption
                checked={analytics}
                label={t("analytics")}
                description={t("analyticsBody")}
                onChange={setAnalytics}
              />
              <ConsentOption
                checked={marketing}
                label={t("marketing")}
                description={t("marketingBody")}
                onChange={setMarketing}
              />
            </div>
          )}

          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            <Button variant="secondary" onClick={() => save(false, false)}>
              {t("reject")}
            </Button>
            {settings ? (
              <Button variant="secondary" onClick={() => save(analytics, marketing)}>
                {t("save")}
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => setSettings(true)}>
                {t("customize")}
              </Button>
            )}
            <Button onClick={() => save(true, true)}>{t("accept")}</Button>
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
