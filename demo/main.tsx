import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import '../src/styles/index.css';
import './demo.css';

const requestedTheme = new URLSearchParams(window.location.search).get('theme');
const initialTheme = requestedTheme === 'light' ? 'light' : 'dark';
document.documentElement.dataset.theme = initialTheme;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App initialTheme={initialTheme} />
  </StrictMode>,
);
