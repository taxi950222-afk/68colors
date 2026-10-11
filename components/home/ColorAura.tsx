export function ColorAura() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="chroma-orb chroma-orb-red absolute -left-16 top-[18%] h-56 w-56 rounded-full" />
      <div className="chroma-orb chroma-orb-green absolute -right-12 top-[38%] h-52 w-52 rounded-full" />
      <div className="chroma-orb chroma-orb-blue absolute bottom-[8%] left-[28%] h-48 w-48 rounded-full" />
    </div>
  );
}
