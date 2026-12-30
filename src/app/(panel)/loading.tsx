/** The shape of a page, shown the moment a link is pressed. */
export default function Loading() {
  return (
    <>
      <header className="band" aria-hidden="true">
        <div className="h-3.5 w-24 rounded-full bg-frame-2" />
        <div className="mt-3.5 h-7 w-[min(30rem,86%)] rounded-full bg-frame-2" />
        <div className="mt-2.5 h-7 w-[min(18rem,54%)] rounded-full bg-frame-2" />
      </header>
      <main id="main" className="sheet-page" aria-busy="true">
        <p className="sr-only" role="status">Loading</p>
        <div className="skeleton h-9 w-56 !rounded-full" />
        <div className="mt-6 space-y-3">{[76, 68, 76, 68, 76].map((h, i) => <div key={i} className="skeleton !rounded-2xl" style={{ height: h, opacity: 1 - i * 0.16 }} />)}</div>
      </main>
    </>
  );
}
