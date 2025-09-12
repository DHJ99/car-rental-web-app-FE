'use client';

import { Provider } from 'react-redux';
import { store } from '@/store/store';
import { AuthProvider } from '@/lib/firebase-auth-context';
import { Toaster } from 'react-hot-toast';
import React from 'react';

export default function Providers({ children }: { children: React.ReactNode }) {
  const isDev = process.env.NODE_ENV !== 'production';

  const content = (
    <Provider store={store}>
      <AuthProvider>
        {children}
      </AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '12px',
          },
        }}
      />
    </Provider>
  );

  if (isDev) {
    return (
      <React.Profiler id="App" onRender={(id, phase, actualDuration) => {
        // eslint-disable-next-line no-console
        console.log(`[Profiler] ${id} ${phase} ${actualDuration.toFixed(2)}ms`);
      }}>
        {content}
      </React.Profiler>
    );
  }

  return content;
}


