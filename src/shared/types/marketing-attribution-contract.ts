/**
 * Ожидаемый контракт маркетинговой атрибуции с бэкендом (реализация — на сервере).
 *
 * **Сессия логина** — `GET /api/v1/auth/sessions/new`
 * Передаём query (все необязательны): `utm_source`, `utm_medium`, `utm_campaign`,
 * `utm_term`, `utm_content`, `ref`. Бэкенд сохраняет их с анонимной сессией и при
 * завершении входа через бота переносит на пользователя; при успешной регистрации
 * по `ref` триггерит внутреннее событие и APNS получателю владельца ссылки (вне фронта).
 *
 * **Список / детали чата** — ответ может включать объект `attribution` с теми же полями
 * (значение на момент создания диалога), чтобы оператор видел источник в UI.
 */

export interface MarketingAttributionDto {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  ref: string | null;
}
