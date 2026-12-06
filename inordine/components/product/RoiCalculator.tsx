"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const WORKING_DAYS = 220;
const TIME_SAVED = 0.7; // ipotesi prudente: si risparmia il 70% del tempo di inserimento
const SETUP = 990;

function planFor(monthlyOrders: number) {
  if (monthlyOrders <= 300) return { name: "Start", monthly: 149 };
  if (monthlyOrders <= 1000) return { name: "Pro", monthly: 299 };
  return { name: "Su misura", monthly: 590 };
}

const eur = (n: number) => n.toLocaleString("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export function RoiCalculator() {
  const [orders, setOrders] = useState(15);
  const [minutes, setMinutes] = useState(6);
  const [hourly, setHourly] = useState(28);

  const hoursYear = (orders * minutes * WORKING_DAYS) / 60;
  const costYear = hoursYear * hourly;
  const savedHours = hoursYear * TIME_SAVED;
  const plan = planFor(Math.round((orders * WORKING_DAYS) / 12));
  const firstYearCost = plan.monthly * 12 + SETUP;
  const net = savedHours * hourly - firstYearCost;

  return (
    <div className="roi">
      <div className="card roi-inputs">
        <div className="range-field">
          <label htmlFor="orders">
            Ordini ricevuti al giorno <output htmlFor="orders">{orders}</output>
          </label>
          <input id="orders" type="range" min={1} max={120} value={orders} onChange={(e) => setOrders(Number(e.target.value))} />
        </div>
        <div className="range-field">
          <label htmlFor="minutes">
            Minuti per inserire un ordine <output htmlFor="minutes">{minutes} min</output>
          </label>
          <input id="minutes" type="range" min={1} max={30} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
        </div>
        <div className="range-field">
          <label htmlFor="hourly">
            Costo aziendale di un&apos;ora di lavoro <output htmlFor="hourly">{eur(hourly)}</output>
          </label>
          <input id="hourly" type="range" min={15} max={60} value={hourly} onChange={(e) => setHourly(Number(e.target.value))} />
        </div>
        <p className="small muted">
          Ipotesi: {WORKING_DAYS} giorni lavorativi l&apos;anno; Inordine riduce del {Math.round(TIME_SAVED * 100)}% il tempo di
          inserimento (resta il tempo di controllo e conferma). Il primo anno include il setup da {eur(SETUP)}.
        </p>
      </div>
      <div className="roi-result" aria-live="polite">
        <div>
          <p className="muted small">Esempio con le tue ipotesi · ore all&apos;anno spese a ricopiare ordini</p>
          <p className="roi-big">{Math.round(hoursYear).toLocaleString("it-IT")} ore</p>
          <p className="muted small">pari a circa {eur(costYear)} di costo del personale.</p>
        </div>
        <div className="roi-split">
          <div>
            <p className="muted small">Ore liberate</p>
            <p className="roi-small">{Math.round(savedHours).toLocaleString("it-IT")}</p>
          </div>
          <div>
            <p className="muted small">Piano adatto</p>
            <p className="roi-small">
              {plan.name} · {eur(plan.monthly)}/mese
            </p>
          </div>
          <div>
            <p className="muted small">Costo primo anno</p>
            <p className="roi-small">{eur(firstYearCost)}</p>
          </div>
          <div>
            <p className="muted small">Saldo netto primo anno</p>
            <p className="roi-small" style={{ color: net >= 0 ? "var(--ok)" : "var(--err)" }}>
              {net >= 0 ? "+" : ""}
              {eur(net)}
            </p>
          </div>
        </div>
        <Link href="/contatti" className="btn btn-primary">
          Mandaci 10 ordini veri <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
