'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { DataTable } from '@/components/DataTable';
import { DataTableToolbar } from '@/components/DataTableToolbar';
import { ErrorState } from '@/components/ErrorState';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { fetchItems } from '@/lib/api';
import type { ItemsQuery, ItemsResponse } from '@/lib/types';

const defaultQuery: ItemsQuery = {
  page: 1,
  page_size: 50,
  sort_by: 'created_at',
  sort_dir: 'desc',
  search: '',
  status: null,
  category: null,
  country: null
};

export default function HomePage() {
  const [searchInput, setSearchInput] = useState(defaultQuery.search ?? '');
  const [debouncedSearch, setDebouncedSearch] = useState(defaultQuery.search ?? '');
  const [filters, setFilters] = useState({
    status: defaultQuery.status,
    category: defaultQuery.category,
    country: defaultQuery.country
  });
  const [pagination, setPagination] = useState({ page: defaultQuery.page ?? 1, page_size: defaultQuery.page_size ?? 50 });
  const [sorting, setSorting] = useState({ sort_by: defaultQuery.sort_by ?? 'created_at', sort_dir: defaultQuery.sort_dir ?? 'desc' });

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(searchInput), 250);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  const queryParams: ItemsQuery = useMemo(
    () => ({
      ...pagination,
      ...sorting,
      search: debouncedSearch,
      ...filters
    }),
    [pagination, sorting, debouncedSearch, filters]
  );

  const { data, isLoading, isFetching, error, refetch } = useQuery<ItemsResponse>({
    queryKey: ['items', queryParams],
    queryFn: () => fetchItems(queryParams),
    placeholderData: (prev) => prev
  });

  useEffect(() => {
    if (data && pagination.page > (data.total_pages || 1)) {
      setPagination((prev) => ({ ...prev, page: data.total_pages || 1 }));
    }
  }, [data, pagination.page]);

  const onSortChange = (columnId: string) => {
    setSorting((prev) => ({
      sort_by: columnId,
      sort_dir: prev.sort_by === columnId && prev.sort_dir === 'desc' ? 'asc' : 'desc'
    }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const onPageChange = (page: number) => {
    setPagination((prev) => ({ ...prev, page: Math.max(1, page) }));
  };

  const onPageSizeChange = (size: number) => {
    setPagination({ page: 1, page_size: size });
  };

  const onFilterChange = (key: 'status' | 'category' | 'country', value: string | null) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  return (
    <div className="space-y-6">
      <DataTableToolbar
        search={searchInput}
        status={filters.status ?? ''}
        category={filters.category ?? ''}
        country={filters.country ?? ''}
        pageSize={pagination.page_size}
        onSearchChange={setSearchInput}
        onFilterChange={onFilterChange}
        onPageSizeChange={onPageSizeChange}
      />

      {error && <ErrorState message={(error as Error).message} onRetry={() => refetch()} />}

      {isLoading && !data ? (
        <LoadingSkeleton rows={12} />
      ) : (
        <DataTable
          data={data?.items ?? []}
          total={data?.total ?? 0}
          page={queryParams.page ?? 1}
          pageSize={queryParams.page_size ?? 50}
          sortBy={queryParams.sort_by ?? 'created_at'}
          sortDir={(queryParams.sort_dir as 'asc' | 'desc') ?? 'desc'}
          isLoading={isFetching}
          onSortChange={onSortChange}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
