// Register Service Worker and handle PWA install prompt
let deferredPrompt;
let isInstalled = false;

// Check if already installed
if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
  isInstalled = true;
  console.log('[PWA] App is running in standalone mode');
}

// Register service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/service-worker.js')
      .then((registration) => {
        console.log('[PWA] Service Worker registered:', registration.scope);

        // Check for updates every hour
        setInterval(() => {
          registration.update();
        }, 60 * 60 * 1000);

        // Handle updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New version available - show update notification
              showUpdateNotification();
            }
          });
        });
      })
      .catch((error) => {
        console.error('[PWA] Service Worker registration failed:', error);
      });
  });
}

// Capture install prompt event (Android/Desktop Chrome)
window.addEventListener('beforeinstallprompt', (e) => {
  // Prevent default mini-infobar
  e.preventDefault();
  deferredPrompt = e;
  
  // Show custom install button after 30 seconds
  setTimeout(() => {
    if (!isInstalled) {
      showInstallPrompt();
    }
  }, 30000); // Show after 30 seconds
});

// Track if user installed the app
window.addEventListener('appinstalled', () => {
  isInstalled = true;
  deferredPrompt = null;
  console.log('[PWA] App installed successfully');
  hideInstallPrompt();
});

// Show custom install prompt
function showInstallPrompt() {
  if (!deferredPrompt || isInstalled) return;

  const installBanner = document.createElement('div');
  installBanner.id = 'pwa-install-banner';
  installBanner.innerHTML = `
    <div style="
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(135deg, #f4a825, #e09616);
      color: white;
      padding: 16px 24px;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 9999;
      display: flex;
      align-items: center;
      gap: 16px;
      max-width: 90%;
      animation: slideUp 0.3s ease-out;
    ">
      <div style="flex: 1;">
        <div style="font-weight: 600; margin-bottom: 4px;">Install Penship</div>
        <div style="font-size: 14px; opacity: 0.9;">Get quick access and work offline</div>
      </div>
      <button 
        id="pwa-install-btn"
        style="
          background: white;
          color: #f4a825;
          border: none;
          padding: 8px 20px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          font-size: 14px;
        "
      >
        Install
      </button>
      <button 
        id="pwa-dismiss-btn"
        style="
          background: transparent;
          color: white;
          border: none;
          padding: 8px;
          cursor: pointer;
          font-size: 20px;
          line-height: 1;
        "
      >
        ×
      </button>
    </div>
    <style>
      @keyframes slideUp {
        from {
          transform: translateX(-50%) translateY(100px);
          opacity: 0;
        }
        to {
          transform: translateX(-50%) translateY(0);
          opacity: 1;
        }
      }
    </style>
  `;

  document.body.appendChild(installBanner);

  // Install button click
  document.getElementById('pwa-install-btn').addEventListener('click', async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    console.log(`[PWA] User ${outcome === 'accepted' ? 'accepted' : 'dismissed'} the install prompt`);
    
    deferredPrompt = null;
    hideInstallPrompt();
  });

  // Dismiss button click
  document.getElementById('pwa-dismiss-btn').addEventListener('click', () => {
    hideInstallPrompt();
    // Don't show again for 7 days
    localStorage.setItem('pwa-dismissed', Date.now().toString());
  });
}

function hideInstallPrompt() {
  const banner = document.getElementById('pwa-install-banner');
  if (banner) {
    banner.remove();
  }
}

// Show update notification when new version available
function showUpdateNotification() {
  const updateBanner = document.createElement('div');
  updateBanner.innerHTML = `
    <div style="
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: #1a1a2e;
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      z-index: 9999;
      display: flex;
      align-items: center;
      gap: 12px;
    ">
      <span>New version available!</span>
      <button 
        onclick="window.location.reload()"
        style="
          background: #f4a825;
          color: white;
          border: none;
          padding: 6px 16px;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          font-size: 13px;
        "
      >
        Update
      </button>
    </div>
  `;
  document.body.appendChild(updateBanner);
}

// Check if dismissed recently
const dismissed = localStorage.getItem('pwa-dismissed');
if (dismissed) {
  const daysSince = (Date.now() - parseInt(dismissed)) / (1000 * 60 * 60 * 24);
  if (daysSince < 7) {
    // Don't show install prompt if dismissed within last 7 days
    deferredPrompt = null;
  }
}

// iOS install instructions (since no auto-prompt)
function showiOSInstallInstructions() {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  const isInStandaloneMode = ('standalone' in window.navigator) && window.navigator.standalone;

  if (isIOS && !isInStandaloneMode) {
    console.log('[PWA] iOS detected - user can install via Safari share button');
    // You can show custom instructions if needed
  }
}

showiOSInstallInstructions();
