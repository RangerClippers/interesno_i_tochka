import { NextResponse } from 'next/server';

/**
 * Apple App Site Association для Universal Links.
 * Задайте APPLE_APP_TEAM_ID и APPLE_APP_BUNDLE_ID в окружении (см. .env.local.example).
 * Если переменные не заданы, отдаётся валидный JSON с пустым `details` (ссылки в приложение не матчятся).
 */
export async function GET() {
  const teamId = process.env.APPLE_APP_TEAM_ID?.trim();
  const bundleId = process.env.APPLE_APP_BUNDLE_ID?.trim();

  const body =
    teamId && bundleId
      ? {
          applinks: {
            apps: [] as string[],
            details: [
              {
                appID: `${teamId}.${bundleId}`,
                paths: ['*', '/', '/auth*', '/video/*', '/feed*', '/chats*', '/buy*', '/invite*'],
              },
            ],
          },
        }
      : {
          applinks: {
            apps: [] as string[],
            details: [] as unknown[],
          },
        };

  return NextResponse.json(body, {
    headers: {
      'Content-Type': 'application/json',
      // Apple рекомендует не кэшировать навсегда на этапе отладки; при необходимости ослабьте на проде.
      'Cache-Control': 'public, max-age=300',
    },
  });
}
