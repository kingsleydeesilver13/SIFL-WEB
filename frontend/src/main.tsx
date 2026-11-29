import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

async function registerSiflServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  // Service Worker script fetches inside cross-origin preview iframes can hit
  // auth-proxy redirects, which browsers reject per the Service Worker spec.
  let isCrossOriginIframe = false;
  try {
    isCrossOriginIframe =
      window.self !== window.top &&
      window.top?.location.origin !== window.location.origin;
  } catch {
    isCrossOriginIframe = true;
  }
  if (isCrossOriginIframe) return;

  const swUrl = import.meta.env.DEV ? '/dev-sw.js?dev-sw' : '/sw.js';
  try {
    const probe = await fetch(swUrl, {
      method: 'GET',
      redirect: 'manual',
      credentials: 'same-origin',
    });
    if (probe.type === 'opaqueredirect' || probe.redirected || !probe.ok) {
      return;
    }

    if (import.meta.env.DEV) {
      await navigator.serviceWorker.register(swUrl, {
        scope: '/',
        type: 'classic',
      });
    } else {
      registerSW({
        immediate: true,
        onRegisterError: () => {},
      });
    }
  } catch {
    // Ignore SW registration failures in restricted browser environments.
  }
}

void registerSiflServiceWorker();

createRoot(document.getElementById('root')!).render(<App />);
