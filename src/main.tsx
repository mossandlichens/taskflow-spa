import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from '@/app/app';
import { ErrorBoundary } from '@/app/error-boundary';
import { useBoardStore } from '@/features/board';
import { useThemeStore } from '@/features/theme';
import '@/styles/index.css';

const container = document.getElementById('root');
if (!container) {
  throw new Error('The page has no #root element to render into.');
}

useThemeStore.getState().openTheme();
useBoardStore.getState().openBoard();

createRoot(container).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
