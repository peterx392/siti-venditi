/** Tipi ed etichette condivisi tra server e componenti client. */

/* ---------- Tipi ---------- */

export type Status = "presente" | "da_verificare" | "mancante" | "non_applicabile";

export type CheckItem = { key: string; label: string; status: Status; note: string; ref: string | null; source: string | null };

export type Component = { name: string; material: string; note: string };

export type Article = {
  id: string;
  created_at: string;
  updated_at: string | null;
  code: string;
  name: string;
  supplier_id: string | null;
  role: "distributore" | "fabbricante" | "importatore" | "da_capire";
  own_brand: boolean;
  food_contact: boolean;
  reusable: boolean;
  components: Component[];
  checklist: CheckItem[];
  completeness: number;
  summary: string | null;
  share_token: string | null;
  share_enabled: boolean;
};

export type Supplier = { id: string; name: string; email: string | null; contact: string | null; created_at: string };

export type DocumentRow = {
  id: string;
  created_at: string;
  article_id: string;
  name: string;
  kind: string | null;
  doc_date: string | null;
  storage_path: string | null;
  mime: string | null;
  size: number | null;
};

export type RequestRow = {
  id: string;
  created_at: string;
  supplier_id: string | null;
  article_ids: string[];
  subject: string;
  body: string;
  status: "bozza" | "inviata" | "ricevuta";
  sent_at: string | null;
  received_at: string | null;
};

export const STATUS_LABEL: Record<Status, string> = {
  presente: "Presente",
  da_verificare: "Da verificare",
  mancante: "Manca",
  non_applicabile: "Non serve",
};

export const STATUS_BADGE: Record<Status, string> = {
  presente: "badge-ok",
  da_verificare: "badge-warn",
  mancante: "badge-err",
  non_applicabile: "badge-neutral",
};

export const ROLE_LABEL: Record<Article["role"], string> = {
  distributore: "Distributore",
  fabbricante: "Fabbricante",
  importatore: "Importatore",
  da_capire: "Da capire",
};

