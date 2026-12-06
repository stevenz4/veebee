import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { DesignPage } from './DesignPage';
import './fonts';
import { applyTokens } from './tokens';
import './design.css';
import './page.css';

applyTokens();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DesignPage />
  </StrictMode>,
);
