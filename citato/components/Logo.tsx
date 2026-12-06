export function Logo() {
  return (
    <span className="logo">
      <svg className="logo-mark" viewBox="0 0 28 28" aria-hidden="true">
        <rect width="28" height="28" rx="8" fill="var(--accent)" />
        <path
          d="M8.5 17.5c0-3.6 1.6-6.3 4.6-7.6l.8 1.3c-1.6.9-2.4 2-2.6 3.3h2.5v4.9H8.5zm6.9 0c0-3.6 1.6-6.3 4.6-7.6l.8 1.3c-1.6.9-2.4 2-2.6 3.3h2.5v4.9h-5.3z"
          fill="#1a1305"
        />
      </svg>
      <span style={{ fontFamily: "var(--font-display)", fontStyle: "italic", fontSize: "1.45rem", fontWeight: 400, letterSpacing: "-0.01em" }}>
        Citato
      </span>
    </span>
  );
}
