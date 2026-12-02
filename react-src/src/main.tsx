import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const root = document.getElementById('web357-lal-root');
if (root && window.web357LimitActiveLogins) {
  createRoot(root).render(<App />);
}
