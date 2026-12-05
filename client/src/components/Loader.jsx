export function Loader() {
  return (
    <div className="loader" role="status" aria-label="Loading">
      <div className="loader-dot" />
    </div>
  );
}

export function ProductSkeletons({ n = 8 }) {
  return (
    <div className="product-grid">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="skel skel-card" />
      ))}
    </div>
  );
}
