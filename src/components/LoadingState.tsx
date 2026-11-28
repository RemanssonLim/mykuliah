export function LoadingState({ rows = 4 }: { rows?: number }) {
  return (
    <div className="col" style={{ gap: 12 }} aria-busy="true" aria-label="Memuat data">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="card" style={{ padding: 18 }}>
          <div className="skeleton" style={{ height: 14, width: '45%', marginBottom: 12 }} />
          <div className="skeleton" style={{ height: 10, width: '80%', marginBottom: 8 }} />
          <div className="skeleton" style={{ height: 10, width: '60%' }} />
        </div>
      ))}
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-label="Memuat halaman">
      <div className="skeleton" style={{ width: 44, height: 44, borderRadius: '50%' }} />
    </div>
  );
}
