"use client";

import { useEffect, useState } from "react";

const CONSENT_KEY = "scrum-poker-cookie-consent";
export const OPEN_COOKIE_SETTINGS_EVENT = "scrum-poker:open-cookie-settings";

export type Consent = {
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

export function useCookieConsent() {
  const [visible, setVisible] = useState(false);
  const [settings, setSettings] = useState(false);
  const [hasDecision, setHasDecision] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (!saved) return setVisible(true);
      setHasDecision(true);
      try {
        const consent = JSON.parse(saved) as Consent;
        setAnalytics(Boolean(consent.analytics));
        setMarketing(Boolean(consent.marketing));
      } catch {
        setVisible(true);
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

  return {
    visible,
    setVisible,
    settings,
    setSettings,
    hasDecision,
    analytics,
    setAnalytics,
    marketing,
    setMarketing,
    save,
  };
}
