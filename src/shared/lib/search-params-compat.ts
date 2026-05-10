/**
 * Из query Next.js попадают в `searchParams` произвольные ключи (`utm_*`, маркетинговый `ref`).
 * При прокидке `{...searchParams}` в JSX имя **`ref`** конфликтует с React (зарезервирован для ref),
 * сервер кидает: "Refs cannot be used in Server Components, nor passed to Client Components".
 * Перед спредом удаляем `ref` (и маркетинговые UTM для чистых API-запросов — опционально).
 */
export function omitReactReservedFromSearchParams<T extends Record<string, unknown>>(sp: T): Omit<T, 'ref'> & Record<string, unknown> {
  if (!sp || typeof sp !== 'object') return {} as Omit<T, 'ref'> & Record<string, unknown>;
  // `ref` резервируется React; из query маркетинга ключ называется так же и ломает RSC/clients при spread.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { ref, ...rest } = sp;
  return rest;
}

/** То же plем UTM перед передачей в API видеосервиса (оставляем только «бизнес»-поля). */
export function stripMarketingQueryKeys<T extends Record<string, unknown>>(sp: T): Record<string, unknown> {
  const base = omitReactReservedFromSearchParams(sp);
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(base)) {
    if (!key.startsWith('utm_')) {
      out[key] = base[key];
    }
  }
  return out;
}
