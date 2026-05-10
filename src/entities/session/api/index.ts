import { BaseApi } from '@/shared/api/baseApi';
import { apiUrl } from '@/shared/config';
import { attributionToSessionQueryParams } from '@/shared/lib/attribution';
import type { MarketingAttributionDto } from '@/shared/types/marketing-attribution-contract';
import { LoginBotUrls, Session } from '../types';

const SERVICE_URL = `${apiUrl}/auth/sessions`;

export class SessionsApi extends BaseApi {
  /**
   * Создание анонимной сессии логина. Бэкенд может принять UTM+ref как query-параметры
   * и привязать их к сессии до завершения входа через бота.
   */
  createSession = async (videoId?: string, attribution?: MarketingAttributionDto | null): Promise<Session> => {
    console.log('[SessionsApi] Creating session with videoId:', videoId || 'none');
    const attrParams = attributionToSessionQueryParams(attribution ?? null);
    const params: Record<string, string> = { ...attrParams };
    if (videoId) params.videoId = videoId;
    return this.publicApi.get(`${SERVICE_URL}/new`, {
      params: Object.keys(params).length ? params : undefined,
    });
  };
  getBotUrl = async (): Promise<string> => this.publicApi.get(`${apiUrl}/bot_url`);
  getBotUrls = async (): Promise<LoginBotUrls> => this.publicApi.get(`${apiUrl}/bot_urls`);
  getSession = async (sessionId: string): Promise<Session> => this.publicApi.get(`${SERVICE_URL}/session/${sessionId}`);
  updateSessionLifeTime = async (sessionId: string): Promise<Session> =>
    this.publicApi.post(`${SERVICE_URL}/session/update-life-time/${sessionId}`);
  deleteSession = async (sessionId: string): Promise<void> =>
    this.publicApi.delete(`${SERVICE_URL}/session/${sessionId}`);
}

export const sessionsApi = new SessionsApi();
