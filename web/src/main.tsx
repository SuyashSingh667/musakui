import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// Ensure initial progress object exists cleanly
if (!localStorage.getItem('chirami_progress_v1')) {
  localStorage.setItem(
    'chirami_progress_v1',
    JSON.stringify({
      version: 1,
      cards: {},
      streakDays: 0,
      lastStudyDay: null,
      totalStrokesDrawn: 0,
    }),
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
