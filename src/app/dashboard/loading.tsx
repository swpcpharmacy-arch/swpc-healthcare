import React from 'react';
import Skeleton from '@/components/ui/skeleton';

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-[#F7FAF9]">
      {/* Top Navbar Skeleton */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/85 px-4 sm:px-6 h-16 flex items-center">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Skeleton className="w-9 h-9 rounded-xl" />
            <div className="hidden sm:block space-y-1.5">
              <Skeleton className="w-32 h-4" />
              <Skeleton className="w-28 h-3" />
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2 bg-slate-100/80 p-1.5 rounded-xl">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="w-16 h-7 rounded-lg" />
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:block space-y-1">
              <Skeleton className="w-32 h-3.5 ml-auto" />
              <Skeleton className="w-24 h-3 ml-auto" />
            </div>
            <Skeleton className="w-24 h-9 rounded-xl" />
          </div>
        </div>
      </header>

      {/* Main Content Skeleton */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-7">
        {/* Compact Command Bar Skeleton */}
        <div className="rounded-3xl p-6 sm:p-7 bg-slate-900 border border-slate-800 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-3 max-w-xl">
            <Skeleton className="w-60 h-8 bg-slate-800" />
            <Skeleton className="w-80 h-4 bg-slate-800/80" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Skeleton className="w-36 h-10 rounded-xl bg-teal-900/70" />
            <Skeleton className="w-28 h-10 rounded-xl bg-slate-800" />
            <Skeleton className="w-24 h-10 rounded-xl bg-slate-800" />
          </div>
        </div>

        {/* 4 Live KPI Cards Skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {[...Array(4)].map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/85 shadow-subtle space-y-3"
            >
              <div className="flex items-center justify-between">
                <Skeleton className="w-24 h-3.5" />
                <Skeleton className="w-4 h-4 rounded-md" />
              </div>
              <Skeleton className="w-16 h-8" />
              <Skeleton className="w-32 h-3" />
            </div>
          ))}
        </div>

        {/* Section Heading */}
        <div className="space-y-1.5">
          <Skeleton className="w-44 h-6" />
          <Skeleton className="w-72 h-3.5" />
        </div>

        {/* 6 Workspace Cards Grid (3x2) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {[...Array(6)].map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/85 shadow-subtle flex flex-col justify-between h-52"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <Skeleton className="w-11 h-11 rounded-xl" />
                  <Skeleton className="w-20 h-6 rounded-full" />
                </div>
                <Skeleton className="w-3/4 h-5" />
                <Skeleton className="w-full h-3" />
                <Skeleton className="w-5/6 h-3" />
              </div>
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <Skeleton className="w-24 h-3" />
                <Skeleton className="w-24 h-3.5" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
