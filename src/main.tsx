import { MotionConfig } from 'motion/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { expose } from './debug';
import './design/fonts';
import { applyTokens } from './design/tokens';
import './design/design.css';
import { F } from './domain/data';
import { sim } from './state/sim';
import { useStore } from './state/store';
import './styles.css';

applyTokens();

expose('store', useStore);
expose('sim', sim);
expose('formations', F);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
);
