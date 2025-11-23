'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';

import { ErrorState } from '@/components/ErrorState';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { fetchItem } from '@/lib/api';

export default function ItemDetailPage() {
  const params = useParams();
  const id = Number(params?.id);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['item', id],
    queryFn: () => fetchItem(id),
    enabled: Number.isFinite(id)
  });

  if (!Number.isFinite(id)) {
    return <ErrorState message="Invalid item id" />;
  }

  if (error) {
    return <ErrorState message={(error as Error).message} onRetry={() => refetch()} />;
  }

  if (isLoading || !data) {
    return <LoadingSkeleton rows={6} />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Item</p>
          <h2 className="text-2xl font-semibold">{data.name}</h2>
          <p className="text-slate-600">Customer: {data.customer_name}</p>
        </div>
        <Link
          href="/"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          ← Back to list
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DetailCard label="Category" value={data.category} />
        <DetailCard label="Status" value={data.status} />
        <DetailCard label="Price" value={`$${Number(data.price).toFixed(2)}`} />
        <DetailCard label="Quantity" value={data.quantity} />
        <DetailCard label="Country" value={data.country} />
        <DetailCard
          label="Created"
          value={new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(
            new Date(data.created_at)
          )}
        />
      </div>
      {data.details && (
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-2">Metadata</p>
          <pre className="text-sm text-slate-700 whitespace-pre-wrap">{JSON.stringify(data.details, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

function DetailCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-500 mb-1">{label}</p>
      <p className="text-lg font-semibold text-ink">{value}</p>
    </div>
  );
}
