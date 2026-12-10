import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { language } from './lib/i18n';
import './index.css';

document.documentElement.lang = language;

createRoot(document.getElementById('root')!).render(<App />);
