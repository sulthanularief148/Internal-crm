'use client';

/** The last resort, when even the frame of the panel cannot be drawn. */
export default function GlobalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en-IN">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#120d20', color: '#fff', fontFamily: 'system-ui, sans-serif' }}>
        <main style={{ padding: 24, maxWidth: 420 }}>
          <h1 style={{ fontSize: 26, lineHeight: 1.25, margin: 0 }}>The panel did not open.</h1>
          <p style={{ color: '#bcb3d3', lineHeight: 1.5 }}>Nothing you saved is lost. Check your connection and try once more.</p>
          <button type="button" onClick={() => retry()} style={{ marginTop: 12, minHeight: 44, padding: '0 20px', border: 0, borderRadius: 99, background: '#8800fa', color: '#fff', font: 'inherit', fontWeight: 600, cursor: 'pointer' }}>Try again</button>
        </main>
      </body>
    </html>
  );
}
