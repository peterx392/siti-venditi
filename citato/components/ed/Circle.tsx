/** Cerchio a matita rossa, tracciato a mano: il segno di Citato quando un nome viene citato. */
export function Circle({ draw = false }: { draw?: boolean }) {
  return (
    <svg className="ed-circle" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path
        data-ed-draw={draw ? "" : undefined}
        pathLength={1}
        d="M16 36 C 9 16, 68 5, 116 6 C 166 7, 197 19, 193 34 C 189 50, 131 58, 87 56 C 42 54, 5 46, 9 30 C 12 19, 32 11, 56 8"
      />
    </svg>
  );
}
