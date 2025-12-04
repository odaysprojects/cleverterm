'use client';

import React from 'react';

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  return (
    <html lang="en">
      <body>
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ maxWidth: 560, padding: 24, border: '1px solid #e5e7eb', borderRadius: 12 }}>
            <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>Something went wrong</h1>
            <p style={{ color: '#6b7280', marginBottom: 12 }}>
              An unexpected error occurred while rendering this page.
            </p>
            {error?.digest && (
              <p style={{ color: '#9ca3af', fontSize: 12 }}>Error ID: {error.digest}</p>
            )}
            <div style={{ marginTop: 16 }}>
              <a href="/" style={{ color: '#0891b2', textDecoration: 'underline' }}>Go back home</a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}

