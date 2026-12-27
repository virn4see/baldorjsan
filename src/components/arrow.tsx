export function Arrow({ dir = "right" }: { dir?: "right" | "left" | "down" }) {
  const rotate = { right: 0, left: 180, down: 90 }[dir];
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" style={rotate ? { rotate: `${rotate}deg` } : undefined}>
      <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
