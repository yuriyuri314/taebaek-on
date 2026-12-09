'use client';

import { useMemo, useState } from 'react';
import { applyFilter } from '@/lib/data';
import { useAllListings } from '@/lib/client';
import { Shell } from '@/components/shell';
import { FilterBar, ListCard, EMPTY_FILTER } from '@/components/filters';

// Figma: 리스트 (363:1415)
export default function ListPage() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(EMPTY_FILTER);
  const [open, setOpen] = useState(null);
  const all = useAllListings();
  const list = useMemo(() => applyFilter(all, filter, query), [all, filter, query]);
  return (
    <Shell active="/list">
      <div style={{ position: 'relative', zIndex: 20 }}>
        <FilterBar query={query} setQuery={setQuery} filter={filter} setFilter={setFilter} open={open} setOpen={setOpen} />
      </div>
      <div style={{ padding: '8px 16px 24px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {list.map(l => <ListCard key={l.id} l={l} />)}
        {!list.length && <p style={{ textAlign: 'center', color: 'var(--g500)', fontSize: 13, padding: 40 }}>조건에 맞는 공간이 없어요</p>}
      </div>
    </Shell>
  );
}
