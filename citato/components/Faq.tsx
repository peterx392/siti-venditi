import { ChevronDown } from "lucide-react";
import type { Faq as FaqType } from "@/lib/types";

export function Faq({ items }: { items: FaqType[] }) {
  return (
    <div className="faq">
      {items.map((f) => (
        <details key={f.q} className="faq-item">
          <summary>
            <span>{f.q}</span>
            <ChevronDown size={18} aria-hidden="true" className="faq-chevron" />
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
