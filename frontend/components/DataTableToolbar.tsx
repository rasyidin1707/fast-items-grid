'use client';

import { CATEGORY_OPTIONS, COUNTRY_OPTIONS, STATUS_OPTIONS } from '@/lib/types';

type Props = {
  search: string;
  status?: string | null;
  category?: string | null;
  country?: string | null;
  pageSize: number;
  onSearchChange: (value: string) => void;
  onFilterChange: (key: 'status' | 'category' | 'country', value: string | null) => void;
  onPageSizeChange: (size: number) => void;
};

export function DataTableToolbar({
  search,
  status,
  category,
  country,
  pageSize,
  onSearchChange,
  onFilterChange,
  onPageSizeChange
}: Props) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="flex-1">
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-[0.2em]">
          Search
        </label>
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search names or customers…"
          className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm focus:border-accent focus:outline-none"
        />
      </div>
      <div className="flex flex-wrap gap-2 md:justify-end">
        <Select label="Status" value={status} options={STATUS_OPTIONS} onChange={(v) => onFilterChange('status', v)} />
        <Select
          label="Category"
          value={category}
          options={CATEGORY_OPTIONS}
          onChange={(v) => onFilterChange('category', v)}
        />
        <Select
          label="Country"
          value={country}
          options={COUNTRY_OPTIONS}
          onChange={(v) => onFilterChange('country', v)}
        />
        <div className="flex flex-col">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-[0.2em]">Rows</label>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="mt-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-accent focus:outline-none"
          >
            {[25, 50, 100, 150, 200].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

type SelectProps = {
  label: string;
  value?: string | null;
  options: string[];
  onChange: (value: string | null) => void;
};

function Select({ label, value, options, onChange }: SelectProps) {
  return (
    <div className="flex flex-col">
      <label className="text-xs font-semibold text-slate-500 uppercase tracking-[0.2em]">{label}</label>
      <select
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value || null)}
        className="mt-1 min-w-[140px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-accent focus:outline-none"
      >
        <option value="">All</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}
