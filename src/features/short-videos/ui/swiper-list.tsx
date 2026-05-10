'use client';

import { Recommendations } from '@/entities/video/types';
import { observer } from 'mobx-react-lite';
import { FC, RefObject, useEffect, useMemo, useRef } from 'react';
import { Virtuoso, VirtuosoHandle } from 'react-virtuoso';
import { shortsPerPage } from '../config';
import { recommendationsVideoStore } from '../model';
import { useHandleKeyboardNavigation } from '../utils/use-handle-keyboard';
import { useHandleMouseWheel } from '../utils/use-handle-mouse-wheel';
import { useHandleSwipe } from '../utils/use-handle-swipe';
import { useShortsHistory } from '../utils/use-shorts-history';
import { useSwipe } from '../utils/use-swipe';
import { SwiperItem } from './swiper-item';
import { SwiperPanel } from './swiper-panel';
export interface SwiperListProps {
  initialData?: Recommendations;
  currentVideoId?: number;
}

export const SwiperList: FC<SwiperListProps> = observer(({ currentVideoId }) => {
  const { items: shorts, loadMore, hasMore, instance } = recommendationsVideoStore;
  const virtuosoRef = useRef<VirtuosoHandle>(null);
  const scrollerRef = useRef<HTMLElement | Window | null>(null);

  const currentVideoIndex = useMemo(
    () => shorts.findIndex(video => video.video_id === currentVideoId),
    [shorts, currentVideoId]
  );
  const isCurrentVideoFound = currentVideoIndex !== -1;

  const { currentIndex, scrollTo } = useSwipe({
    items: shorts,
    virtuosoRef,
    index: isCurrentVideoFound ? currentVideoIndex : 0,
  });

  useShortsHistory(shorts[currentIndex]?.video_id);
  useHandleSwipe(scrollerRef, scrollTo);
  useHandleKeyboardNavigation({ scrollTo });
  useHandleMouseWheel({ containerRef: scrollerRef as RefObject<HTMLDivElement>, scrollTo });

  useEffect(() => {
    //загрузка маршрута впервые
    if (!instance) {
      loadMore(shortsPerPage, currentVideoId);
    }
  }, [currentVideoId, instance, loadMore]);

  if (!shorts.length) return null;

  return (
    <div className='h-screen relative m-auto w-fit' style={{ touchAction: 'pan-y' }}>
      <SwiperPanel scrollTo={scrollTo} />
      <Virtuoso
        ref={virtuosoRef}
        scrollerRef={ref => {
          scrollerRef.current = ref as HTMLElement | null;
          if (scrollerRef.current) {
            scrollerRef.current.style.touchAction = 'none';
          }
        }}
        {...(isCurrentVideoFound ? { initialTopMostItemIndex: currentVideoIndex } : {})}
        className='h-screen w-[calc(100vh*(9/16))] max-w-[100vw] scrollbar-hide overflow-hidden'
        overscan={1}
        followOutput='smooth'
        data={shorts}
        /* можно добавить isScrolling + PreviewImage для оптимизации  */
        itemContent={(index, video) => {
          return (
            <div key={video.video_id || index} className='p-0 h-screen sm:p-5 sm:h-[calc(100vh-40px)]'>
              <SwiperItem video={video} isActive={currentIndex === index} />
            </div>
          );
        }}
        endReached={() => hasMore && loadMore(2)}
      />
    </div>
  );
});
