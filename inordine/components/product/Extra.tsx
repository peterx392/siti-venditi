import { Reveal } from "@/components/Reveal";
import { RoiCalculator } from "./RoiCalculator";

export function Extra() {
  return (
    <section className="section" aria-labelledby="calcolatore">
      <div className="container">
        <Reveal>
          <p className="eyebrow">Calcolatore</p>
          <h2 id="calcolatore" className="h2 narrow">Quanto ti costa oggi ricopiare gli ordini?</h2>
          <p className="section-intro narrow">
            Muovi i cursori con i tuoi numeri. Il calcolo è trasparente: niente stime gonfiate, le ipotesi sono scritte sotto.
          </p>
        </Reveal>
        <RoiCalculator />
      </div>
    </section>
  );
}
