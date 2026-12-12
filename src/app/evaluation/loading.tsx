import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function EvaluationLoading() {
  return (
    <div className="min-h-screen bg-[#F7FAF9]">
      <div className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
        <Skeleton className="h-8 w-44 rounded-xl" />
        <Skeleton className="h-8 w-64 rounded-xl hidden lg:block" />
        <Skeleton className="h-8 w-28 rounded-xl" />
      </div>
      <div className="max-w-7xl mx-auto p-6 md:p-8 space-y-6">
        <Skeleton className="h-28 w-full rounded-3xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-28 rounded-3xl" />
          <Skeleton className="h-28 rounded-3xl" />
          <Skeleton className="h-28 rounded-3xl" />
          <Skeleton className="h-28 rounded-3xl" />
        </div>
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    </div>
  );
}
