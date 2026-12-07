import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary
    fallback={
      <div className="flex min-h-screen items-center justify-center bg-white px-6 text-center text-sm text-slate-700">
        Javiera Toledo — Portafolio Digital
      </div>
    }
  >
    <App />
  </ErrorBoundary>,
);
