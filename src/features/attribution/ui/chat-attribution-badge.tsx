'use client';

import type { MarketingAttributionDto } from '@/shared/types/marketing-attribution-contract';
import { Popover } from 'antd';
import clsx from 'clsx';

function dtoHasAny(a: MarketingAttributionDto): boolean {
  return (
    Boolean(a.utm_source?.trim()) ||
    Boolean(a.utm_medium?.trim()) ||
    Boolean(a.utm_campaign?.trim()) ||
    Boolean(a.utm_term?.trim()) ||
    Boolean(a.utm_content?.trim()) ||
    Boolean(a.ref?.trim())
  );
}

const DETAIL_ROWS: { key: keyof MarketingAttributionDto; label: string }[] = [
  { key: 'utm_source', label: 'utm_source' },
  { key: 'utm_medium', label: 'utm_medium' },
  { key: 'utm_campaign', label: 'utm_campaign' },
  { key: 'utm_term', label: 'utm_term' },
  { key: 'utm_content', label: 'utm_content' },
  { key: 'ref', label: 'ref' },
];

function AttributionDetail({ attribution }: { attribution: MarketingAttributionDto }) {
  return (
    <div className='max-w-xs py-1 space-y-1.5'>
      <p className='text-[11px] font-medium text-gray-600 uppercase tracking-wide'>Атрибуция</p>
      <dl className='space-y-1 text-xs'>
        {DETAIL_ROWS.map(({ key, label }) => (
          <div key={key} className='flex gap-2'>
            <dt className='shrink-0 text-gray-500'>{label}</dt>
            <dd className='min-w-0 break-all text-gray-900'>
              {(attribution[key] && String(attribution[key]).trim()) || '—'}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ChatAttributionBadge({
  attribution,
  compact = false,
}: {
  attribution?: MarketingAttributionDto | null;
  compact?: boolean;
}) {
  if (!attribution || !dtoHasAny(attribution)) return null;

  const summary =
    (attribution.utm_source?.trim() && attribution.utm_source) ||
    (attribution.ref?.trim() && `ref: ${attribution.ref}`) ||
    '—';

  return (
    <Popover content={<AttributionDetail attribution={attribution} />} placement='bottomLeft' mouseEnterDelay={0.2}>
      <button
        type='button'
        className={clsx(
          'shrink-0 max-w-[10rem] truncate rounded-md border border-sky-300/80 bg-sky-50 px-2 py-0.5 text-left text-[11px] font-medium leading-tight text-sky-950 cursor-help',
          !compact && 'sm:max-w-[12rem]',
          compact && 'max-w-[6.5rem] px-1.5 text-[10px]',
        )}
        aria-label='Показать UTM и ref'>
        <span className='block truncate select-none'>{summary}</span>
      </button>
    </Popover>
  );
}
