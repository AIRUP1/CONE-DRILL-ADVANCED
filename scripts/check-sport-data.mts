import { SPORT_FIGURES } from "../client/src/lib/sportAnatomyData.js";

for (const sport of SPORT_FIGURES) {
  for (const pos of sport.positions) {
    const hasNonPrimary = pos.muscleActivations.some(
      (m) => m.activationLevel === "secondary" || m.activationLevel === "stabilizer"
    );
    if (!hasNonPrimary) {
      console.log("MISSING non-primary:", sport.id, pos.id);
      console.log("  levels:", pos.muscleActivations.map((m) => m.activationLevel));
    }
  }
}
console.log("Done checking sport data.");
