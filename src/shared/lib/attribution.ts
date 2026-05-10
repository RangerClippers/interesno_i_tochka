/**
 * Маркетинговая атрибуция: 5×UTM + ref.
 * First-touch: при наличии уже сохранённой неистёкшей атрибуции новые UTM в URL не перезаписывают её.
 */

import type { MarketingAttributionDto } from '@/shared/types/marketing-attribution-contract';

export const UTM_PARAM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
] as const;

export type UtmParamKey = (typeof UTM_PARAM_KEYS)[number];

export const REF_PARAM_KEY = 'ref';

export type AttributionPayload = MarketingAttributionDto;

const STORAGE_KEY = 'marketing_attribution_v1';

/** 90 дней по умолчанию */
export const ATTRIBUTION_TTL_MS = 90 * 24 * 60 * 60 * 1000;

type StoredAttribution = AttributionPayload & {
  saved_at: number;
  expires_at: number;
};

export function emptyAttribution(): AttributionPayload {
  return {
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    utm_term: null,
    utm_content: null,
    ref: null,
  };
}

export function hasAnyAttribution(p: AttributionPayload): boolean {
  return UTM_PARAM_KEYS.some(k => Boolean(p[k]?.trim())) || Boolean(p.ref?.trim());
}

export function parseAttributionFromSearchParams(searchParams: URLSearchParams): AttributionPayload {
  const p = emptyAttribution();
  for (const key of UTM_PARAM_KEYS) {
    const v = searchParams.get(key);
    if (v != null && v !== '') p[key] = v;
  }
  const ref = searchParams.get(REF_PARAM_KEY);
  if (ref != null && ref !== '') p.ref = ref;
  return p;
}

function parseStored(raw: string): StoredAttribution | null {
  try {
    const o = JSON.parse(raw) as StoredAttribution;
    if (typeof o.expires_at !== 'number' || typeof o.saved_at !== 'number') return null;
    return o;
  } catch {
    return null;
  }
}

export function loadPersistedAttribution(): AttributionPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = parseStored(raw);
    if (!s) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    if (Date.now() > s.expires_at) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return {
      utm_source: s.utm_source,
      utm_medium: s.utm_medium,
      utm_campaign: s.utm_campaign,
      utm_term: s.utm_term,
      utm_content: s.utm_content,
      ref: s.ref,
    };
  } catch {
    return null;
  }
}

function persistPayload(payload: AttributionPayload): void {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  const stored: StoredAttribution = {
    ...payload,
    saved_at: now,
    expires_at: now + ATTRIBUTION_TTL_MS,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    /* quota / private mode */
  }
}

/**
 * Синхронизация localStorage с текущим URL.
 * First-touch: если уже есть валидная атрибуция в storage, не затираем её новыми UTM из URL.
 */
export function syncAttributionFromUrl(): void {
  if (typeof window === 'undefined') return;

  const fromUrl = parseAttributionFromSearchParams(new URLSearchParams(window.location.search));
  if (!hasAnyAttribution(fromUrl)) return;

  const persisted = loadPersistedAttribution();
  if (persisted && hasAnyAttribution(persisted)) return;

  persistPayload(fromUrl);
}

/** Параметры для query в `GET .../auth/sessions/new` (бэкенд должен принять эти имена). */
export function attributionToSessionQueryParams(
  a: AttributionPayload | null,
): Record<string, string> {
  if (!a || !hasAnyAttribution(a)) return {};
  const out: Record<string, string> = {};
  for (const key of UTM_PARAM_KEYS) {
    const v = a[key];
    if (v) out[key] = v;
  }
  if (a.ref) out[REF_PARAM_KEY] = a.ref;
  return out;
}

export function getAttributionForSessionRequest(): Record<string, string> {
  const p = loadPersistedAttribution();
  return attributionToSessionQueryParams(p);
}
