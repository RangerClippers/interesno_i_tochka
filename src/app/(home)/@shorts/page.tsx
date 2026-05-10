import { fetchVideoRecommendations } from '@/entities/video/api/server';
import { RecommendationsSearchParams } from '@/entities/video/types';
import { shortsPerPage, ShortVideoList } from '@/features/short-videos';
import { stripMarketingQueryKeys } from '@/shared/lib/search-params-compat';

export default async function Shorts({ searchParams }: { searchParams: RecommendationsSearchParams }) {
  const category = searchParams.category || 'all';
  if (category !== 'all' && category !== 'shorts') {
    return null;
  }

  const cleanQuery = stripMarketingQueryKeys(
    searchParams as RecommendationsSearchParams & Record<string, unknown>,
  );

  const { data } = await fetchVideoRecommendations({
    limit: shortsPerPage,
    category: 'shorts',
    ...cleanQuery,
  });

  return <ShortVideoList vertical={searchParams.category === 'shorts'} {...(data && { initialData: data })} />;
}
