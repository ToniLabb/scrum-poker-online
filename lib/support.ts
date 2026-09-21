const DEFAULT_PAYPAL_ME_URL = "https://www.paypal.com/paypalme/circofrenia";

function normalizePaypalMeUrl(value?: string) {
  const url = (value || DEFAULT_PAYPAL_ME_URL).trim().replace(/\/+$/, "");
  return url || DEFAULT_PAYPAL_ME_URL;
}

export const paypalMeUrl = normalizePaypalMeUrl(process.env.NEXT_PUBLIC_PAYPAL_ME_URL);

export function getSupportUrl(amount?: 3 | 5 | 10) {
  return amount ? `${paypalMeUrl}/${amount}` : paypalMeUrl;
}
