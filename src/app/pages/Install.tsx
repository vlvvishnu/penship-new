import { useEffect, useState } from 'react';
import { PenshipIcon } from '@/app/components/PenshipIcon';
import { useTheme } from '@/contexts/ThemeContext';

type InstallState = 'loading' | 'ready' | 'installed' | 'unsupported' | 'ios';

export default function Install() {
  const [installState, setInstallState] = useState<InstallState>('loading');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    // Check if already installed
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;

    if (isStandalone) {
      setInstallState('installed');
      return;
    }

    // Check iOS
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const isSafari = /safari/i.test(navigator.userAgent) && !/chrome/i.test(navigator.userAgent);

    if (isIOS) {
      setInstallState('ios');
      return;
    }

    // Listen for beforeinstallprompt
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setInstallState('ready');
    };

    window.addEventListener('beforeinstallprompt', handler);

    // If no prompt fires within 1s, mark as unsupported
    const timer = setTimeout(() => {
      setInstallState(prev => prev === 'loading' ? 'unsupported' : prev);
    }, 1000);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      clearTimeout(timer);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    setIsInstalling(true);
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallState('installed');
    }
    setIsInstalling(false);
    setDeferredPrompt(null);
  };

  const isDark = theme === 'dark';

  const styles = {
    page: {
      minHeight: '100vh',
      background: isDark ? 'hsl(220 20% 10%)' : 'oklch(98% 0.01 40)',
      display: 'flex',
      flexDirection: 'column' as const,
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      fontFamily: "'Georgia', serif",
      position: 'relative' as const,
      overflow: 'hidden',
    },
    glow: {
      position: 'absolute' as const,
      width: '600px',
      height: '600px',
      borderRadius: '50%',
      background: isDark
        ? 'radial-gradient(circle, rgba(244,168,37,0.08) 0%, transparent 70%)'
        : 'radial-gradient(circle, rgba(244,168,37,0.12) 0%, transparent 70%)',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      pointerEvents: 'none' as const,
    },
    card: {
      position: 'relative' as const,
      zIndex: 1,
      width: '100%',
      maxWidth: '420px',
      background: isDark ? 'hsl(220 18% 12%)' : '#ffffff',
      border: `1px solid ${isDark ? 'hsl(220 14% 25%)' : 'hsl(220 13% 91%)'}`,
      borderRadius: '24px',
      padding: '48px 40px',
      textAlign: 'center' as const,
      boxShadow: isDark
        ? '0 32px 64px rgba(0,0,0,0.4)'
        : '0 32px 64px rgba(0,0,0,0.08)',
    },
    iconWrap: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '24px',
      position: 'relative' as const,
    },
    iconRing: {
      position: 'absolute' as const,
      inset: '-12px',
      borderRadius: '28px',
      border: '1px solid rgba(244,168,37,0.3)',
      animation: 'pulse-ring 2s ease-in-out infinite',
    },
    appName: {
      fontSize: '32px',
      fontWeight: 700,
      color: isDark ? 'hsl(210 40% 96%)' : 'hsl(220 20% 10%)',
      marginBottom: '8px',
      letterSpacing: '-0.5px',
      fontFamily: "'Kyiv Type Serif', Georgia, serif",
    },
    tagline: {
      fontSize: '15px',
      color: isDark ? 'hsl(215 20% 55%)' : 'hsl(220 9% 46%)',
      marginBottom: '36px',
      lineHeight: 1.6,
    },
    featureList: {
      listStyle: 'none',
      padding: 0,
      margin: '0 0 36px 0',
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '12px',
      textAlign: 'left' as const,
    },
    featureItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      fontSize: '14px',
      color: isDark ? 'hsl(210 40% 80%)' : 'hsl(220 20% 30%)',
    },
    featureDot: {
      width: '6px',
      height: '6px',
      borderRadius: '50%',
      background: '#f4a825',
      flexShrink: 0,
    },
    installBtn: {
      width: '100%',
      padding: '14px 24px',
      background: '#f4a825',
      color: '#1a1a1a',
      border: 'none',
      borderRadius: '12px',
      fontSize: '16px',
      fontWeight: 700,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      fontFamily: 'inherit',
    },
    secondaryBtn: {
      width: '100%',
      padding: '12px 24px',
      background: 'transparent',
      color: isDark ? 'hsl(215 20% 55%)' : 'hsl(220 9% 46%)',
      border: `1px solid ${isDark ? 'hsl(220 14% 25%)' : 'hsl(220 13% 85%)'}`,
      borderRadius: '12px',
      fontSize: '14px',
      cursor: 'pointer',
      marginTop: '10px',
      transition: 'all 0.2s ease',
      fontFamily: 'inherit',
    },
    iosStep: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '14px',
      padding: '14px',
      background: isDark ? 'hsl(220 20% 8%)' : 'hsl(220 14% 96%)',
      borderRadius: '12px',
      marginBottom: '10px',
      textAlign: 'left' as const,
    },
    iosStepNum: {
      width: '26px',
      height: '26px',
      borderRadius: '50%',
      background: '#f4a825',
      color: '#1a1a1a',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '13px',
      fontWeight: 700,
      flexShrink: 0,
    },
    iosStepText: {
      fontSize: '14px',
      color: isDark ? 'hsl(210 40% 80%)' : 'hsl(220 20% 30%)',
      lineHeight: 1.5,
      paddingTop: '3px',
    },
    successIcon: {
      width: '64px',
      height: '64px',
      borderRadius: '50%',
      background: 'rgba(74, 222, 128, 0.15)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 24px',
      fontSize: '28px',
    },
  };

  return (
    <>
      <style>{`
        @keyframes pulse-ring {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.05); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .install-card {
          animation: fadeUp 0.5s ease forwards;
        }
        .install-btn:hover {
          background: #e09820 !important;
          transform: translateY(-1px);
          box-shadow: 0 8px 24px rgba(244,168,37,0.3);
        }
        .install-btn:active {
          transform: translateY(0);
        }
        .secondary-btn:hover {
          opacity: 0.8;
        }
      `}</style>

      <div style={styles.page}>
        <div style={styles.glow} />

        <div style={styles.card} className="install-card">

          {/* ── ALREADY INSTALLED ── */}
          {installState === 'installed' && (
            <>
              <div style={styles.successIcon}>✓</div>
              <div style={styles.appName}>You're all set!</div>
              <p style={styles.tagline}>Penship is installed on your device. Open it from your home screen.</p>
              <button
                style={styles.installBtn}
                className="install-btn"
                onClick={() => window.location.href = '/dashboard'}
              >
                Open Penship
              </button>
            </>
          )}

          {/* ── READY TO INSTALL ── */}
          {installState === 'ready' && (
            <>
              <div style={styles.iconWrap}>
                <div style={styles.iconRing} />
                <PenshipIcon size={64} />
              </div>
              <div style={styles.appName}>Install Penship</div>
              <p style={styles.tagline}>Write screenplays offline, faster — right from your home screen.</p>

              <ul style={styles.featureList}>
                {[
                  'Works offline — write anywhere, anytime',
                  'No browser chrome, full-screen focus',
                  'Instant launch from home screen',
                  'Auto-syncs when back online',
                ].map((f, i) => (
                  <li key={i} style={styles.featureItem}>
                    <span style={styles.featureDot} />
                    {f}
                  </li>
                ))}
              </ul>

              <button
                style={styles.installBtn}
                className="install-btn"
                onClick={handleInstall}
                disabled={isInstalling}
              >
                {isInstalling ? 'Installing...' : '⬇ Install App'}
              </button>
              <button
                style={styles.secondaryBtn}
                className="secondary-btn"
                onClick={() => window.location.href = '/dashboard'}
              >
                Continue in browser
              </button>
            </>
          )}

          {/* ── IOS INSTRUCTIONS ── */}
          {installState === 'ios' && (
            <>
              <div style={styles.iconWrap}>
                <div style={styles.iconRing} />
                <PenshipIcon size={64} />
              </div>
              <div style={styles.appName}>Install on iOS</div>
              <p style={styles.tagline}>Follow these steps to add Penship to your home screen.</p>

              <div style={{ marginBottom: '24px' }}>
                {[
                  { step: 1, text: 'Tap the Share button at the bottom of Safari (the box with an arrow pointing up)' },
                  { step: 2, text: 'Scroll down and tap "Add to Home Screen"' },
                  { step: 3, text: 'Tap "Add" in the top right corner' },
                ].map(({ step, text }) => (
                  <div key={step} style={styles.iosStep}>
                    <div style={styles.iosStepNum}>{step}</div>
                    <div style={styles.iosStepText}>{text}</div>
                  </div>
                ))}
              </div>

              <button
                style={styles.secondaryBtn}
                className="secondary-btn"
                onClick={() => window.location.href = '/dashboard'}
              >
                Continue in browser
              </button>
            </>
          )}

          {/* ── UNSUPPORTED / LOADING ── */}
          {(installState === 'unsupported' || installState === 'loading') && (
            <>
              <div style={styles.iconWrap}>
                <PenshipIcon size={64} />
              </div>
              <div style={styles.appName}>Install Penship</div>
              <p style={styles.tagline}>
                {installState === 'loading'
                  ? 'Checking install availability...'
                  : 'To install Penship, open this page in Chrome on Android, or Safari on iOS.'}
              </p>
              <button
                style={styles.secondaryBtn}
                className="secondary-btn"
                onClick={() => window.location.href = '/dashboard'}
              >
                Continue in browser
              </button>
            </>
          )}

        </div>
      </div>
    </>
  );
}