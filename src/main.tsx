import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Remove qualquer Service Worker / cache antigo de preview anterior para evitar carregar versão desatualizada
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.getRegistrations().then(async (regs) => {
    if (regs.length === 0) return;
    await Promise.all(regs.map((r) => r.unregister()));
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    if (!sessionStorage.getItem('guardioes_sw_cleared')) {
      sessionStorage.setItem('guardioes_sw_cleared', '1');
      window.location.reload();
    }
  }).catch(() => {});
}

createRoot(document.getElementById('root')!).render(<App />);
