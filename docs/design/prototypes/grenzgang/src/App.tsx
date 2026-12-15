import { useState } from "react";
import DrivePlate from "./components/RoadCanvas";
import {
  Fahrzeuge,
  Faelle,
  Impressum,
  Kopf,
  Lexikon,
  Mechanik,
  Strecke,
  Weltlage,
} from "./components/Dossier";
import { vehicles, type Vehicle } from "./data/world";

export default function App() {
  const [vehicle, setVehicle] = useState<Vehicle>(vehicles[3]);
  const [legIdx, setLegIdx] = useState(0);

  return (
    <div className="relative min-h-screen bg-paper">
      <div className="grain" aria-hidden="true" />
      <Kopf />
      <Weltlage />
      <Strecke legIdx={legIdx} setLegIdx={setLegIdx} />
      <DrivePlate vehicle={vehicle} legIdx={legIdx} setLegIdx={setLegIdx} />
      <Fahrzeuge vehicle={vehicle} setVehicle={setVehicle} />
      <Faelle />
      <Lexikon />
      <Mechanik />
      <Impressum />
    </div>
  );
}
