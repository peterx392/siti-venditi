"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button type="button" className="btn btn-secondary no-print" onClick={() => window.print()}>
      <Printer size={18} aria-hidden="true" /> Stampa o salva in PDF
    </button>
  );
}
