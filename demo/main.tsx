import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { getSkinDefinition, isSkinId } from '../src/react';
import type { AppearanceTheme, SkinId } from '../src/react';
import '../src/styles/index.css';
import './demo.css';

const params = new URLSearchParams(window.location.search);
const requestedSkin = params.get('skin');
const initialSkin: SkinId = isSkinId(requestedSkin) ? requestedSkin : 'focus';
const requestedTheme = params.get('theme');
const initialTheme: AppearanceTheme =
  requestedTheme === 'dark' || requestedTheme === 'light'
    ? requestedTheme
    : getSkinDefinition(initialSkin).defaultTheme;

document.documentElement.dataset.fsSkin = initialSkin;
document.documentElement.dataset.theme = initialTheme;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App initialSkin={initialSkin} initialTheme={initialTheme} />
  </StrictMode>,
);