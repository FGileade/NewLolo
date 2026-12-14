import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {initSso} from './sso';
import {initCloudSave} from './cloudSave';

initSso();
initCloudSave();

createRoot(document.getElementById('root')!).render(<App />);
