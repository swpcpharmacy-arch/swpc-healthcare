'use client';

import React, { useEffect, useState } from 'react';
import { WifiOff, UploadCloud, Trash2, CheckCircle2 } from 'lucide-react';
import {
  getOfflineDrafts,
  OfflineVisitDraft,
  purgeOfflineDraft,
} from '@/lib/inhomesss/offline-storage';
import { createHomeVisitAction } from '@/app/home-visit/actions';

interface OfflineSyncBannerProps {
  onSynced?: () => void;
}

export default function OfflineSyncBanner({ onSynced }: OfflineSyncBannerProps) {
  const [drafts, setDrafts] = useState<OfflineVisitDraft[]>([]);
  const [isOnline, setIsOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  useEffect(() => {
    setDrafts(getOfflineDrafts());
    setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (drafts.length === 0 && isOnline && !syncMessage) return null;

  const handleSyncAll = async () => {
    if (!isOnline || syncing || drafts.length === 0) return;
    setSyncing(true);
    setSyncMessage('');

    let syncedCount = 0;
    for (const draft of drafts) {
      const res = await createHomeVisitAction(draft.assessment, draft.drps, {
        fromOfflineSync: true,
      });
      if (res.success) {
        // PDPA Guardrail: immediately purge local draft after server sync
        purgeOfflineDraft(draft.draftId);
        syncedCount++;
      }
    }

    setDrafts(getOfflineDrafts());
    setSyncing(false);

    if (syncedCount > 0) {
      setSyncMessage(
        `ซิงค์ข้อมูลขึ้นระบบสำเร็จ ${syncedCount} รายการ และล้างข้อมูลชั่วคราวออกจากอุปกรณ์แล้ว (PDPA Safe)`
      );
      if (onSynced) onSynced();
    }
  };

  return (
    <div className="space-y-2">
      {!isOnline && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 flex items-center gap-3 text-amber-900 text-xs sm:text-sm">
          <WifiOff className="w-5 h-5 text-amber-600 shrink-0" />
          <span>
            <strong>โหมดออฟไลน์:</strong> คุณสามารถกรอกแบบประเมินและบันทึกร่างไว้ในเครื่องได้ ระบบจะล้างร่างออกทันทีเมื่อซิงค์สำเร็จ
          </span>
        </div>
      )}

      {drafts.length > 0 && (
        <div className="rounded-2xl bg-cyan-50 border border-cyan-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-bold text-cyan-900">
              มีแบบร่างเยี่ยมบ้านรอซิงค์ {drafts.length} รายการ
            </p>
            <p className="text-xs text-cyan-700">
              รหัสเคส: {drafts.map((d) => d.assessment.case_code).join(', ')}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!isOnline || syncing}
              onClick={handleSyncAll}
              className="btn-primary text-xs px-4 py-2 flex items-center gap-1.5 disabled:opacity-50"
            >
              <UploadCloud className="w-4 h-4" />
              <span>{syncing ? 'กำลังซิงค์...' : 'ซิงค์ข้อมูล & ล้างร่าง'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                drafts.forEach((d) => purgeOfflineDraft(d.draftId));
                setDrafts([]);
              }}
              className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition"
              title="ลบร่างทั้งหมด"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {syncMessage && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-center gap-2.5 text-emerald-800 text-xs sm:text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}
    </div>
  );
}
