export function Logo() {
  return (
    <span className="logo">
      <svg className="logo-mark" viewBox="0 0 28 28" aria-hidden="true">
        <rect width="28" height="28" rx="8" fill="var(--accent)" />
        <path d="M9 7.5h7l3.5 3.5v9.5H9z" fill="none" stroke="#fffaf3" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="m11.8 15.6 1.9 1.9 3.4-3.6" stroke="#fffaf3" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
      <span style={{ fontFamily: "var(--font-display)", fontWeight: 560, fontSize: "1.25rem", letterSpacing: "-0.02em" }}>Dichiaro</span>
    </span>
  );
}
