export interface CurrencyOption {
  code: string;
  label: string;
  locale: string;
}

export const CURRENCIES: CurrencyOption[] = [
  { code: 'USD', label: 'USD $', locale: 'en-US' },
  { code: 'EUR', label: 'EUR €', locale: 'es-ES' },
  { code: 'GBP', label: 'GBP £', locale: 'en-GB' },
  { code: 'MXN', label: 'MXN $', locale: 'es-MX' },
  { code: 'COP', label: 'COP $', locale: 'es-CO' },
  { code: 'ARS', label: 'ARS $', locale: 'es-AR' },
  { code: 'CLP', label: 'CLP $', locale: 'es-CL' },
  { code: 'PEN', label: 'PEN S/', locale: 'es-PE' },
  { code: 'VES', label: 'VES Bs', locale: 'es-VE' },
  { code: 'BRL', label: 'BRL R$', locale: 'pt-BR' },
  { code: 'CAD', label: 'CAD $', locale: 'en-CA' },
  { code: 'JPY', label: 'JPY ¥', locale: 'ja-JP' },
  { code: 'AUD', label: 'AUD $', locale: 'en-AU' },
  { code: 'CNY', label: 'CNY ¥', locale: 'zh-CN' },
  { code: 'KRW', label: 'KRW ₩', locale: 'ko-KR' },
  { code: 'INR', label: 'INR ₹', locale: 'hi-IN' },
];

const TZ_EXACT: Record<string, string> = {
  'America/Mexico_City': 'MXN',
  'America/Monterrey': 'MXN',
  'America/Chihuahua': 'MXN',
  'America/Tijuana': 'MXN',
  'America/Bogota': 'COP',
  'America/Santiago': 'CLP',
  'America/Lima': 'PEN',
  'America/Caracas': 'VES',
  'America/Buenos_Aires': 'ARS',
  'America/Cordoba': 'ARS',
  'America/Mendoza': 'ARS',
  'America/Sao_Paulo': 'BRL',
  'America/Rio_Branco': 'BRL',
  'America/La_Paz': 'BOB',
  'America/Guayaquil': 'USD',
  'America/Quito': 'USD',
  'America/Panama': 'USD',
  'America/New_York': 'USD',
  'America/Chicago': 'USD',
  'America/Denver': 'USD',
  'America/Los_Angeles': 'USD',
  'America/Phoenix': 'USD',
  'America/Anchorage': 'USD',
  'America/Havana': 'CUP',
  'America/Toronto': 'CAD',
  'America/Vancouver': 'CAD',
  'America/Montreal': 'CAD',
  'America/Montevideo': 'UYU',
  'America/Asuncion': 'PYG',
  'America/Managua': 'NIO',
  'America/Guatemala': 'GTQ',
  'America/Tegucigalpa': 'HNL',
  'America/El_Salvador': 'USD',
  'America/Santo_Domingo': 'DOP',
  'America/Puerto_Rico': 'USD',
  'America/Costa_Rica': 'CRC',
  'America/Cancun': 'MXN',
  'Europe/Madrid': 'EUR',
  'Europe/Paris': 'EUR',
  'Europe/Berlin': 'EUR',
  'Europe/Rome': 'EUR',
  'Europe/Lisbon': 'EUR',
  'Europe/Amsterdam': 'EUR',
  'Europe/Brussels': 'EUR',
  'Europe/Dublin': 'EUR',
  'Europe/Athens': 'EUR',
  'Europe/Vienna': 'EUR',
  'Europe/Warsaw': 'EUR',
  'Europe/London': 'GBP',
  'Asia/Tokyo': 'JPY',
  'Asia/Seoul': 'KRW',
  'Asia/Shanghai': 'CNY',
  'Asia/Kolkata': 'INR',
  'Asia/Calcutta': 'INR',
  'Asia/Hong_Kong': 'HKD',
  'Asia/Singapore': 'SGD',
  'Australia/Sydney': 'AUD',
  'Australia/Melbourne': 'AUD',
  'Pacific/Auckland': 'NZD',
  'Africa/Johannesburg': 'ZAR',
};

const LANG_CURRENCY: Record<string, string> = {
  'en-US': 'USD',
  'en-GB': 'GBP',
  'en-CA': 'CAD',
  'es-MX': 'MXN',
  'es-CO': 'COP',
  'es-AR': 'ARS',
  'es-CL': 'CLP',
  'es-PE': 'PEN',
  'es-VE': 'VES',
  'es-UY': 'UYU',
  'es-PY': 'PYG',
  'es-BO': 'BOB',
  'es-EC': 'USD',
  'es-CR': 'CRC',
  'es-GT': 'GTQ',
  'es-DO': 'DOP',
  'pt-BR': 'BRL',
  'fr-FR': 'EUR',
  'de-DE': 'EUR',
  'it-IT': 'EUR',
  'ja-JP': 'JPY',
  'ko-KR': 'KRW',
  'zh-CN': 'CNY',
  'hi-IN': 'INR',
};

export function detectInitialCurrency(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz) {
      if (TZ_EXACT[tz]) return TZ_EXACT[tz];
      if (tz.startsWith('America/Argentina/')) return 'ARS';
      if (tz.startsWith('Asia/Calcutta') || tz.startsWith('Asia/Kolkata')) return 'INR';
      if (tz.startsWith('America/')) return 'USD';
      if (tz.startsWith('Europe/')) return 'EUR';
    }
  } catch {
    /* noop */
  }

  const lang = navigator.language || 'en-US';
  if (LANG_CURRENCY[lang]) return LANG_CURRENCY[lang];
  const base = lang.split('-')[0];
  if (LANG_CURRENCY[base]) return LANG_CURRENCY[base];
  return 'USD';
}

export function localeForCurrency(currency: string): string {
  const found = CURRENCIES.find((c) => c.code === currency);
  if (found) return found.locale;
  try {
    return Intl.NumberFormat().resolvedOptions().locale;
  } catch {
    return 'es-CO';
  }
}
