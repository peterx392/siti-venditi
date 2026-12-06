/** Il ritaglio: domanda del cliente, risposta dell'AI, il tuo nome evidenziato, la fonte in nota (contratto §2). */
export function HeroVisual() {
  return (
    <div className="clip" role="img" aria-label="Esempio: alla domanda su una buona pizzeria a Bergamo, una risposta AI elenca tre locali e il secondo, la tua pizzeria, è evidenziato">
      <div aria-hidden="true">
        <div className="clip-kicker">
          <span>Risposta di un assistente AI</span>
          <span>Esempio</span>
        </div>
        <p className="clip-q">Una buona pizzeria a Bergamo per una cena con amici?</p>
        <ol className="clip-list">
          <li>
            <span className="n">1.</span>
            <span>
              <strong>Pizzeria Esempio Uno</strong>: impasto a lunga lievitazione, molto citata nelle recensioni.
            </span>
          </li>
          <li>
            <span className="n">2.</span>
            <span>
              <strong className="hl">La tua pizzeria</strong>: ottimo rapporto qualità-prezzo e tavoli grandi, ideale per gruppi.
            </span>
          </li>
          <li>
            <span className="n">3.</span>
            <span>
              <strong>Pizzeria Esempio Tre</strong>: forno a legna in centro, meglio prenotare.
            </span>
          </li>
        </ol>
        <p className="clip-foot">Fonti citate: Google Maps · TripAdvisor · giornale locale — nomi fittizi</p>
      </div>
      <div className="clip-stamp" aria-hidden="true">
        <strong>72</strong>
        <span>
          visibilità AI
          <br />
          report di esempio
        </span>
      </div>
    </div>
  );
}
