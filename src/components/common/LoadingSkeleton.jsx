export function SkeletonBlock({ width = '100%', height = 16, style = {} }) {
  return <div className="skeleton" style={{ width, height, ...style }} />;
}

export function SkeletonCardList({ count = 3 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <SkeletonBlock width="45%" height={14} />
          <SkeletonBlock width="80%" height={22} />
          <SkeletonBlock width="65%" height={14} />
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <SkeletonBlock width={90} height={30} />
            <SkeletonBlock width={90} height={30} />
          </div>
        </div>
      ))}
    </div>
  );
}
