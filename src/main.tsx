import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import './styles/ui.css';
import './styles/labs.css';
import App from './App';

const container = document.getElementById('root');

if (!container) {
  throw new Error('No se encontró el elemento #root.');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
