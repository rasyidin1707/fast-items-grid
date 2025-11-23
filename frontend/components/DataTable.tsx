'use client';

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import Link from 'next/link';
import { useMemo, useRef } from 'react';

import { Item } from '@/lib/types';

type Props = {
  data: Item[];
  total: number;
  page: number;
  pageSize: number;
  sortBy: string;
  sortDir: 'asc' | 'desc';
  isLoading?: boolean;
  onSortChange: (columnId: string) => void;
  onPageChange: (page: number) => void;
};

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dateFmt = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' });

export function DataTable({
  data,
  total,
  page,
  pageSize,
  sortBy,
  sortDir,
  isLoading,
  onSortChange,
  onPageChange
}: Props) {
  const columns = useMemo<ColumnDef<Item>[]>(
    () => [
      {
        header: 'Name',
        accessorKey: 'name',
        cell: (info) => (
          <Link
            href={`/items/${info.row.original.id}`}
            title={info.getValue<string>()}
            className="text-accent font-semibold hover:underline block max-w-[220px] truncate"
          >
            {info.getValue<string>()}
          </Link>
        )
      },
      {
        header: 'Category',
        accessorKey: 'category',
        cell: (info) => <span className="uppercase text-[11px] tracking-wide text-slate-600">{info.getValue<string>()}</span>
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: (info) => {
          const value = info.getValue<string>();
          const color =
            value === 'completed'
              ? 'bg-emerald-100 text-emerald-800'
              : value === 'pending'
                ? 'bg-amber-100 text-amber-800'
                : value === 'cancelled'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-blue-100 text-blue-800';
          return (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${color}`}>
              {value}
            </span>
          );
        }
      },
      {
        header: 'Price',
        accessorKey: 'price',
        cell: (info) => currency.format(Number(info.getValue()))
      },
      {
        header: 'Qty',
        accessorKey: 'quantity'
      },
      {
        header: 'Customer',
        accessorKey: 'customer_name'
      },
      {
        header: 'Country',
        accessorKey: 'country'
      },
      {
        header: 'Created',
        accessorKey: 'created_at',
        cell: (info) => dateFmt.format(new Date(info.getValue<string>()))
      }
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    state: {
      sorting: [{ id: sortBy, desc: sortDir === 'desc' }]
    }
  });

  const parentRef = useRef<HTMLDivElement>(null);
  const rowVirtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 56,
    overscan: 8
  });

  const rows = table.getRowModel().rows;
  const virtualItems = rowVirtualizer.getVirtualItems();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="min-w-full table-fixed border-b border-slate-200 bg-white">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const isActive = header.column.id === sortBy;
                  const indicator = isActive ? (sortDir === 'asc' ? '↑' : '↓') : '';
                  return (
                    <th
                      key={header.id}
                      className="px-4 py-3 cursor-pointer select-none"
                      onClick={() => onSortChange(header.column.id)}
                    >
                      <div className="flex items-center gap-2">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        <span className="text-slate-400">{indicator}</span>
                      </div>
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
        </table>
        <div
          ref={parentRef}
          className="max-h-[520px] overflow-y-auto"
        >
          <div style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}>
            {virtualItems.map((virtualRow) => {
              const row = rows[virtualRow.index];
              return (
                <table
                  key={row.id}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${virtualRow.start}px)`
                  }}
                  className="min-w-full table-fixed"
                >
                  <tbody>
                    <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-4 py-3 text-sm text-slate-800">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              );
            })}
            {isLoading && data.length === 0 && (
              <div className="p-4 text-sm text-slate-500">Loading data…</div>
            )}
            {!isLoading && data.length === 0 && (
              <div className="p-4 text-sm text-slate-500">No results found.</div>
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="text-sm text-slate-600">
          Showing page {page} of {totalPages} • {total.toLocaleString()} records
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40 hover:bg-slate-50"
          >
            Previous
          </button>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40 hover:bg-slate-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
