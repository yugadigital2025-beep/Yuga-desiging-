export default function Brand({ compact = false }) {
  return (
    <a className={`brand ${compact ? "brand-compact" : ""}`} href="/" aria-label="YUGA DIGITAL home">
      <span className="brand-mark">Y</span>
      <span className="brand-word">YUGA<span>DIGITAL</span></span>
    </a>
  );
}