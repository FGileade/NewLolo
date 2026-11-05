import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (new URLSearchParams(location.search).has('emu')) {
  import('./emulator/EmulatorPage').then(({default: EmulatorPage}) => {
    createRoot(document.getElementById('root')!).render(<EmulatorPage />);
  });
} else {
  createRoot(document.getElementById('root')!).render(<App />);
}
