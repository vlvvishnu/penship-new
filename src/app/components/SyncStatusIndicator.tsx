import { useState, useEffect, useRef } from 'react';
import { WifiOff, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

type SyncStatus = 'synced' | 'syncing' | 'offline' | 'error';

interface SyncStatusIndicatorProps {
  status?: SyncStatus;
  unsyncedCount?: number;
}

export function SyncStatusIndicator({ status = 'synced', unsyncedCount = 0 }: SyncStatusIndicatorProps) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [visible, setVisible] = useState(true);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const getState = () => {
    if (!isOnline) return 'offline';
    if (status === 'syncing') return 'syncing';
    if (status === 'error' || unsyncedCount > 0) return 'error';
    return 'synced';
  };

  const currentState = getState();

  useEffect(() => {
    setVisible(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    // Auto-hide after 3s only when synced
    if (currentState === 'synced') {
      hideTimer.current = setTimeout(() => setVisible(false), 3000);
    }
    return () => { if (hideTimer.current) clearTimeout(hideTimer.current); };
  }, [currentState]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const getInfo = () => {
    if (!isOnline) return { icon: WifiOff,      text: 'Offline',       color: '#ef4444', spin: false };
    if (status === 'syncing') return { icon: Loader2,   text: 'Syncing...',    color: '#60a5fa', spin: true  };
    if (status === 'error' || unsyncedCount > 0) return {
      icon: AlertCircle,
      text: unsyncedCount > 0 ? `${unsyncedCount} unsynced` : 'Sync error',
      color: '#fbbf24',
      spin: false,
    };
    return { icon: CheckCircle2, text: 'Synced', color: '#4ade80', spin: false };
  };

  const info = getInfo();
  const Icon = info.icon;

  if (!visible) return null;

  return (
    <>
      <style>{`
        @keyframes syncSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes syncFadeIn { from { opacity: 0; } to { opacity: 1; } }
        .sync-indicator { animation: syncFadeIn 0.3s ease forwards; }
      `}</style>
      <div
        className="sync-indicator"
        style={{
          display:    'flex',
          alignItems: 'center',
          gap:        '5px',
          padding:    '4px 8px',
          borderRadius: '6px',
        }}
      >
        <Icon
          size={14}
          style={{
            color:     info.color,
            flexShrink: 0,
            animation: info.spin ? 'syncSpin 1s linear infinite' : 'none',
          }}
        />
        <span style={{
          fontSize:   '13px',
          fontWeight: 500,
          color:      info.color,
          whiteSpace: 'nowrap',
        }}>
          {info.text}
        </span>
      </div>
    </>
  );
}