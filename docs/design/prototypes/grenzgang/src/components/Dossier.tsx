import { useMemo, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  cases,
  legs,
  lexikon,
  mechanik,
  roadmap,
  vehicles,
  type Vehicle,
} from "../data/world";

/* ------------------------------ Bausteine ------------------------------ */

export function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: [0.16, 0.84, 0.32, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Stamp({ text, tone = "signal" }: { text: string; tone?: "signal" | "gruen" }) {
  const reduce = useReducedMotion();
  const color = tone === "signal" ? "#d2431f" : "#1b6b4b";
  return (
    <motion.span
      initial={reduce ? false : { scale: 1.5, opacity: 0, rotate: -14 }}
      whileInView={{ scale: 1, opacity: 1, rotate: -7 }}
      viewport={{ once: true }}
      transition={{ duration: 0.24, ease: [0.2, 0.9, 0.3, 1] }}
      className="lbl inline-block border-2 px-3 py-1.5"
      style={{ color, borderColor: color, letterSpacing: "0.28em" }}
    >
      {text}
    </motion.span>
  );
}

export function Section({
  nr,
  titel,
  legend,
  children,
}: {
  nr: string;
  titel: string;
  legend: string;
  children: ReactNode;
}) {
  return (
    <section id={`s${nr}`} className="scroll-mt-4 border-t border-ink/45">
      <div className="mx-auto max-w-[1500px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[64px_1fr]">
          <div className="hidden lg:block">
            <div className="sticky top-6 pt-10">
              <div className="font-display text-[20px] leading-none text-signal">§{nr}</div>
              <div className="rail-legend lbl mt-8 text-mute">{legend}</div>
            </div>
          </div>
          <div className="py-10 lg:border-l lg:border-ink/25 lg:py-16 lg:pl-12">
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
              <span className="font-display text-[18px] leading-none text-signal lg:hidden">§{nr}</span>
              <h2 className="font-display text-[clamp(30px,5.4vw,58px)] leading-[0.9] tracking-[-0.035em]">
                {titel}
              </h2>
            </div>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Field({ label, value, mono = true }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div className="lbl lbl-rule border-ink/35 text-mute">{label}</div>
      <div className={`mt-1.5 text-[13px] ${mono ? "num" : ""}`}>{value}</div>
    </div>
  );
}

/* ------------------------------- Kopf ------------------------------- */

export function Kopf() {
  return (
    <header className="relative isolate overflow-hidden bg-ink text-paper">
      <div className="absolute inset-0">
        <img
          src="images/hero-arterial.jpg"
          alt="Nasse Ausfallstraße am Stadtrand bei Nacht, Natriumdampflicht, Plattenbauten im Gegenlicht"
          className="h-full w-full object-cover object-[62%_58%] opacity-90"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/82 to-ink/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/70" />
      </div>

      {/* Dokumentleiste */}
      <div className="relative z-10 mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
        <div className="flex items-baseline gap-4">
          <span className="font-display text-[19px] tracking-[-0.02em]">IDApTIK</span>
          <span className="lbl text-paper/55">Spielstrand 03</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="lbl text-paper/55">Dok. 03-DR</span>
          <span className="lbl text-paper/55">Rev. 0.4 · Wheel</span>
          <span className="lbl text-paper/55">344 km</span>
          <span className="lbl border border-signal px-2 py-1 text-signal">Kompromittiert</span>
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-[1500px] px-5 pb-12 pt-[16vh] sm:px-8 sm:pb-16 sm:pt-[22vh]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div>
            <div className="lbl text-signal">Test Drive III · Neue Deutsche Welle / Post-Wall Industrial</div>
            <h1 className="mt-5 font-display text-[clamp(56px,13vw,164px)] leading-[0.8] tracking-[-0.055em]">
              GRENZ
              <br />
              GANG
            </h1>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Stamp text="Ein Lauf · Zwei Blicke" />
              <Stamp text="Ereignisquelle" tone="gruen" />
            </div>
          </div>

          <div className="self-end">
            <p className="text-[clamp(18px,2.2vw,25px)] leading-[1.35] font-medium">
              Fünf Etappen von Lichtenberg nach Jüterbog. Jessica fährt. Q liest das Netz.
              Kein Bildschirm zeigt beides.
            </p>
            <p className="gloss mt-5 text-paper/72">
              Five legs, 344 kilometres, one gate that only opens from the inside. A Test Drive III
              strand for IDApTIK: real roads, real traffic, real cops — and a second player who
              never sees the road.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
              {[
                ["Etappen", "5 an der Zahl"],
                ["Länge", "344 km"],
                ["Fahrzeuge", "5 Wagen"],
                ["Fälle", "3 Akten"],
                ["Spieler", "2 · asymmetrisch"],
                ["Gemeinsame Bilder", "0"],
              ].map(([k, v]) => (
                <div key={k}>
                  <div className="lbl lbl-rule border-paper/35 text-paper/55">{k}</div>
                  <div className="num mt-1.5 text-[15px]">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-paper/20">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-8 gap-y-2 px-5 py-3 sm:px-8">
          {[
            ["§01", "Weltlage"],
            ["§02", "Die Strecke"],
            ["§03", "Der Lauf"],
            ["§04", "Fahrzeuge"],
            ["§05", "Fälle"],
            ["§06", "Lexikon"],
            ["§07", "Mechanik"],
          ].map(([n, t]) => (
            <a
              key={n}
              href={`#s${n.slice(1)}`}
              className="lbl text-paper/55 transition-colors hover:text-signal"
            >
              <span className="text-signal">{n}</span> {t}
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}

/* ------------------------------ Weltlage ------------------------------ */

export function Weltlage() {
  return (
    <Section nr="01" titel="Weltlage" legend="Genre · Neue Deutsche Welle / Post-Wall Industrial">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:gap-14">
        <Reveal>
          <p className="text-[clamp(19px,2.4vw,27px)] leading-[1.32] font-medium">
            Die Welt ist nicht kaputt, sie ist nur zu Ende gebaut. Zwischen Kokerei und
            Plattenbau liegt eine Straße, auf der niemand mehr kontrolliert wird — und auf der
            trotzdem alle langsamer fahren, wenn sie an der alten Schranke vorbeikommen.
          </p>
          <div className="mt-7 columns-1 gap-10 text-[15.5px] leading-[1.62] sm:columns-2 [&>p]:mb-4">
            <p>
              Der Strand kommt aus der Test-Drive-III-Linie: keine Rennstrecke, sondern ein Weg.
              Fünf Etappen, echte Straßen, Verkehr, Polizei, Bahnübergänge mit Zügen, die man
              nicht überholen kann. Die Wertung ist eine Zeit in Minuten und Sekunden, und die
              einzige Belohnung ist, dass man sie beim nächsten Mal besser hat.
            </p>
            <p>
              Die Tonspur kommt aus der Neuen Deutschen Welle — jener Bewegung, die Alfred
              Hilsberg 1979 in <em>Sounds</em> „Aus grauer Städte Mauern“ taufte: deutsch gesungene
              Musik zwischen Minimal-Synth und industriellem Lärm, zwischen DAF, Trio,
              Fehlfarben, Neonbabies und den Einstürzenden Neubauten, deren Instrumente aus
              Bohrmaschinen und Blech bestanden.
            </p>
            <p>
              Was danach kam, ist die eigentliche Spielwelt: das, was man Post-Wall Industrial
              nennt. Leere Werke, in denen Techno läuft. Verkehrsleitstellen, die über Modemleitungen
              erreichbar sind. Eine Infrastruktur, die weiterläuft, obwohl niemand mehr weiß, wer
              sie bezahlt. Genau darin liegt der Auftrag.
            </p>
            <p>
              IDApTIK ist ein Spiel über asymmetrisches Wissen. Der eine bewegt sich durch die
              Welt, der andere durch das Netz — und beide haben recht, ohne je dasselbe zu sehen.
              Dieser Strand verlegt das Prinzip hinter ein Steuer: wer fährt, sieht die Straße;
              wer hackt, sieht die Topologie. Absprachen laufen über Sprache, nicht über Karte.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <figure>
            <div className="relative aspect-[3/2] overflow-hidden bg-ink">
              <img
                src="images/grenzuebergang.jpg"
                alt="Leerer Grenzübergang im Morgengrauen, hochgezogene Schranke, verlassene Kontrollbude"
                className="h-full w-full object-cover opacity-95"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
            </div>
            <figcaption className="lbl mt-3 border-t border-ink/30 pt-2 text-mute">
              Abb. 1 — Kontrollpunkt, leer. Der Übergang ist kein Gegner, sondern eine Akte.
            </figcaption>
          </figure>

          <blockquote className="mt-9 border-l-2 border-signal pl-5">
            <p className="gloss text-[21px] leading-[1.42] text-ink">
              „Aus grauer Städte Mauern.“
            </p>
            <footer className="lbl mt-3 text-mute">
              Alfred Hilsberg · Sounds 10–12/79
            </footer>
          </blockquote>

          <div className="mt-9 space-y-3 border-t border-ink/30 pt-5">
            {[
              ["Prinzip", "Asymmetrisches Wissen"],
              ["Perspektiven", "Fahrer · Hacker"],
              ["Takt", "Fixe Zeitschritte, interpoliert"],
              ["Zustand", "Ereignisquelle, kein Speicherstand"],
            ].map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4">
                <span className="lbl text-mute">{k}</span>
                <span className="num text-[13px]">{v}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

/* ------------------------------ Strecke ------------------------------ */

export function Strecke({
  legIdx,
  setLegIdx,
}: {
  legIdx: number;
  setLegIdx: (n: number) => void;
}) {
  return (
    <Section nr="02" titel="Die Strecke" legend="Fünf Etappen · mehrere Wege · ein Kür je Etappe">
      <Reveal>
        <p className="max-w-[72ch] text-[16px] leading-[1.6] text-ink2">
          Die Gesamtstrecke beginnt in Lichtenberg und endet an der Ausfahrt 09 bei Jüterbog.
          Jede Etappe bietet mindestens zwei Straßen und einen Kür, der auf keiner Karte steht.
          Wer abkommt, kann jederzeit zurück auf die Straße — gegen Zeit.
        </p>
      </Reveal>

      <div className="mt-9 overflow-x-auto">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr className="border-y border-ink/45">
              {["Nr", "Von → Nach", "km", "Zielzeit", "Wetter / Zeit", "Kür", "Gefahr"].map((h, i) => (
                <th
                  key={h}
                  className={`lbl py-2.5 pr-4 text-mute ${i > 1 ? "text-right" : ""}`}
                  scope="col"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {legs.map((l, i) => (
              <tr
                key={l.nr}
                onClick={() => setLegIdx(i)}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter" || ev.key === " ") {
                    ev.preventDefault();
                    setLegIdx(i);
                  }
                }}
                tabIndex={0}
                aria-selected={i === legIdx}
                className={`cursor-pointer border-b border-ink/20 align-top outline-offset-2 transition-colors ${
                  i === legIdx ? "bg-signal/12" : "hover:bg-ink/[0.055] focus-visible:bg-ink/[0.055]"
                }`}
              >
                <td className="num py-4 pr-4 text-[13px] text-signal">{l.nr}</td>
                <td className="py-4 pr-6">
                  <div className="font-display text-[16px] leading-tight tracking-[-0.015em]">
                    {l.von}
                  </div>
                  <div className="num mt-1 text-[12px] text-mute">↓ {l.nach}</div>
                  <p className="gloss mt-2 max-w-[46ch] text-[15px]">{l.note}</p>
                </td>
                <td className="num py-4 pr-4 text-right text-[13px]">{l.km}</td>
                <td className="num py-4 pr-4 text-right text-[13px]">{l.zeit}</td>
                <td className="py-4 pr-4 text-right">
                  <div className="num text-[12px]">{l.wetter}</div>
                  <div className="num mt-1 text-[11px] text-mute">{l.tageszeit}</div>
                </td>
                <td className="num py-4 pr-4 text-right text-[12px] text-signal">{l.kuerzel}</td>
                <td className="num py-4 text-right text-[12px] text-ink2">{l.gefahr}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="lbl mt-4 text-mute">
        Zeile wählen → Etappe in §03 übernehmen · Angaben ohne Gewähr, Stand Rev. 0.4
      </p>
    </Section>
  );
}

/* ------------------------------ Fahrzeuge ------------------------------ */

export function Fahrzeuge({
  vehicle,
  setVehicle,
}: {
  vehicle: Vehicle;
  setVehicle: (v: Vehicle) => void;
}) {
  return (
    <Section nr="04" titel="Fahrzeuge" legend="Fünf Wagen · ein Prototyp · gesperrter Bestand">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.55fr_0.45fr] lg:gap-12">
        <div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-y border-ink/45">
                  {["Fahrzeug", "Klasse", "PS", "kW", "Vmax", "0–100", "Masse", "Preis"].map((h, i) => (
                    <th key={h} className={`lbl py-2.5 pr-4 text-mute ${i > 1 ? "text-right" : ""}`} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v) => (
                  <tr
                    key={v.id}
                    onClick={() => setVehicle(v)}
                    onKeyDown={(ev) => {
                      if (ev.key === "Enter" || ev.key === " ") {
                        ev.preventDefault();
                        setVehicle(v);
                      }
                    }}
                    tabIndex={0}
                    aria-selected={v.id === vehicle.id}
                    className={`cursor-pointer border-b border-ink/20 outline-offset-2 transition-colors ${
                      v.id === vehicle.id ? "bg-signal/15" : "hover:bg-ink/[0.055] focus-visible:bg-ink/[0.055]"
                    }`}
                  >
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-block h-2 w-2 ${v.id === vehicle.id ? "bg-signal" : "bg-ink/25"}`}
                        />
                        <span className="font-display text-[15px] tracking-[-0.015em]">{v.name}</span>
                      </div>
                      <div className="num mt-1 pl-[18px] text-[11px] text-mute">
                        {v.jahr} · Bestand {v.bestand}
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 text-[12px] text-ink2">{v.klasse}</td>
                    <td className="num py-3.5 pr-4 text-right text-[13px]">{v.ps}</td>
                    <td className="num py-3.5 pr-4 text-right text-[13px]">{v.kw}</td>
                    <td className="num py-3.5 pr-4 text-right text-[13px]">{v.vmax}</td>
                    <td className="num py-3.5 pr-4 text-right text-[13px]">{v.nullHundert}</td>
                    <td className="num py-3.5 pr-4 text-right text-[13px]">{v.masse} kg</td>
                    <td className="num py-3.5 text-right text-[13px] text-signal">{v.preis}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 border-t border-ink/30 pt-6 sm:grid-cols-2">
            <div>
              <div className="lbl text-mute">Handhabung</div>
              <p className="gloss mt-2 text-[17px] text-ink">{vehicle.note}</p>
            </div>
            <div>
              <div className="lbl text-mute">Im Lauf</div>
              <div className="mt-3 space-y-3">
                {[
                  ["Höchstgeschwindigkeit", vehicle.drive.top, 310],
                  ["Beschleunigung", Math.round(vehicle.drive.acc * 100), 100],
                  ["Grip", Math.round(vehicle.drive.grip * 100), 100],
                ].map(([l, val, max]) => (
                  <div key={String(l)}>
                    <div className="flex items-baseline justify-between">
                      <span className="lbl text-mute">{l}</span>
                      <span className="num text-[12px]">{val}</span>
                    </div>
                    <div className="mt-1.5 h-[3px] w-full bg-ink/15">
                      <div
                        className="h-full bg-signal transition-[width] duration-300"
                        style={{ width: `${Math.round((Number(val) / Number(max)) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="lbl mt-5 leading-[1.7] text-mute">
                Auswahl übernimmt §03 · Fahrphysik im Lauf
              </p>
            </div>
          </div>
        </div>

        <Reveal>
          <figure className="lg:sticky lg:top-8">
            <div className="relative aspect-[3/2] overflow-hidden bg-ink">
              <img
                src="images/car-hangar.jpg"
                alt="Kastiger Limousinenwagen der späten achtziger Jahre in einer Betonhalle"
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
            </div>
            <figcaption className="lbl mt-3 border-t border-ink/30 pt-2 text-mute">
              Abb. 2 — Prüfhalle. Keiner der Wagen ist hier schnell. Zwei sind ehrlich.
            </figcaption>
            <div className="mt-6 space-y-4">
              <Field label="Zulassung" value={`03-DR / ${vehicle.id}`} />
              <Field label="Antrieb" value={vehicle.antrieb} />
              <Field label="Höchstgeschwindigkeit" value={`${vehicle.vmax} km/h`} />
              <Field label="Beschleunigung 0–100" value={vehicle.nullHundert} />
              <Field label="Masse" value={`${vehicle.masse} kg · ${vehicle.masse / vehicle.ps} kg/PS`} />
            </div>
            <p className="mt-5 border-t border-ink/30 pt-4 text-[12px] leading-[1.6] text-mute">
              {vehicle.eng}
            </p>
          </figure>
        </Reveal>
      </div>
    </Section>
  );
}

/* ------------------------------- Fälle ------------------------------- */

export function Faelle() {
  return (
    <Section nr="05" titel="Fälle" legend="Drei Akten · Auftragsketten · Fehlschlag und Honorar">
      <div className="space-y-12">
        {cases.map((c, i) => (
          <Reveal key={c.id} delay={i * 0.05}>
            <article className="border border-ink/35">
              <div className="flex flex-wrap items-start justify-between gap-5 border-b border-ink/35 bg-ink/[0.045] px-6 py-5">
                <div>
                  <div className="lbl text-signal">Fall {c.id}</div>
                  <h3 className="mt-2 font-display text-[clamp(24px,3.6vw,38px)] leading-[0.95] tracking-[-0.03em]">
                    „{c.titel}“
                  </h3>
                  <p className="gloss mt-1.5 text-[17px]">{c.untertitel}</p>
                </div>
                <div className="flex flex-col items-end gap-3">
                  <Stamp
                    text={c.status === "aktiv" ? "Aktiv" : c.status === "offen" ? "Offen" : "Gesperrt"}
                    tone={c.status === "aktiv" ? "gruen" : "signal"}
                  />
                  <div className="num text-right text-[12px] text-mute">
                    Dauer {c.dauer}
                    <br />
                    {c.honorar}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-8 px-6 py-7 lg:grid-cols-[1.1fr_0.9fr]">
                <div>
                  <p className="text-[15.5px] leading-[1.62]">{c.lage}</p>

                  <div className="mt-7">
                    <div className="lbl lbl-rule border-ink/35 text-mute">Auftragskette</div>
                    <ol className="mt-4 space-y-3">
                      {c.auftrag.map((a, n) => (
                        <li key={a} className="flex gap-4">
                          <span className="num mt-[3px] text-[11px] text-signal">
                            {String(n + 1).padStart(2, "0")}
                          </span>
                          <span className="text-[14.5px] leading-[1.5]">{a}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div>
                  <div className="border border-signal/45 bg-signal/[0.07] p-5">
                    <div className="lbl text-signal">Epistemik</div>
                    <p className="gloss mt-2.5 text-[16px] leading-[1.5] text-ink">{c.epistemik}</p>
                  </div>

                  <div className="mt-6">
                    <div className="lbl lbl-rule border-ink/35 text-mute">Risiken</div>
                    <ul className="mt-3 space-y-2">
                      {c.risiken.map((r) => (
                        <li key={r} className="flex gap-3 text-[13.5px] leading-[1.5]">
                          <span className="mt-[7px] inline-block h-[5px] w-[5px] shrink-0 bg-signal" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6">
                    <div className="lbl lbl-rule border-ink/35 text-mute">Fehlschlag</div>
                    <p className="num mt-2.5 text-[12px] leading-[1.7] text-ink2">{c.fehlschlag}</p>
                  </div>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------ Lexikon ------------------------------ */

const kategorien = ["ALLE", "WELT", "NETZ", "MUSIK", "MASCHINE"] as const;

export function Lexikon() {
  const [kat, setKat] = useState<(typeof kategorien)[number]>("ALLE");
  const [q, setQ] = useState("");

  const gefiltert = useMemo(() => {
    const t = q.trim().toLowerCase();
    return lexikon
      .filter((e) => (kat === "ALLE" ? true : e.kategorie === kat))
      .filter((e) =>
        t === ""
          ? true
          : (e.term + e.gloss + e.querverweis).toLowerCase().includes(t),
      )
      .sort((a, b) => a.term.localeCompare(b.term, "de"));
  }, [kat, q]);

  return (
    <Section nr="06" titel="Lexikon" legend="Enzyklopädie der Welt · Wahrheit, keine Fläche">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div className="flex flex-wrap gap-2">
          {kategorien.map((k) => (
            <button
              key={k}
              onClick={() => setKat(k)}
              className={`lbl border px-3.5 py-2 transition-colors ${
                kat === k
                  ? "border-signal bg-signal text-paper"
                  : "border-ink/30 text-ink2 hover:border-signal hover:text-signal"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="flex min-w-[230px] flex-1 items-center gap-3 border-b border-ink/35 pb-2 sm:max-w-[320px]">
          <svg width="15" height="15" viewBox="0 0 15 15" aria-hidden="true" className="shrink-0">
            <circle cx="6.5" cy="6.5" r="5" fill="none" stroke="#4a463c" strokeWidth="1.4" />
            <line x1="10.3" y1="10.3" x2="14" y2="14" stroke="#4a463c" strokeWidth="1.4" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Eintrag suchen …"
            aria-label="Lexikon durchsuchen"
            className="num w-full bg-transparent text-[13px] outline-none placeholder:text-mute"
          />
          <span className="num text-[11px] text-mute">{gefiltert.length}</span>
        </div>
      </div>

      {gefiltert.length === 0 ? (
        <div className="mt-10 border border-dashed border-ink/35 px-6 py-14 text-center">
          <div className="lbl text-mute">Kein Eintrag</div>
          <p className="gloss mx-auto mt-3 max-w-[42ch] text-[18px]">
            Das Lexikon ist eine Wahrheit, keine Fläche. Was hier fehlt, ist entweder noch nicht
            geschrieben oder bereits gelöscht worden.
          </p>
          <button
            onClick={() => {
              setQ("");
              setKat("ALLE");
            }}
            className="lbl mt-6 border border-signal px-5 py-2.5 text-signal transition-colors hover:bg-signal hover:text-paper"
          >
            Filter zurücksetzen
          </button>
        </div>
      ) : (
        <div className="mt-9 columns-1 gap-10 lg:columns-2">
          {gefiltert.map((e) => (
            <div key={e.term} className="mb-8 break-inside-avoid border-t border-ink/30 pt-4">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-[19px] leading-tight tracking-[-0.02em]">
                  {e.term}
                </h3>
                <span
                  className={`lbl ${
                    e.kategorie === "NETZ"
                      ? "text-signal"
                      : e.kategorie === "MUSIK"
                        ? "text-gruen"
                        : "text-mute"
                  }`}
                >
                  {e.kategorie}
                </span>
              </div>
              <p className="gloss mt-2.5 text-[16px] leading-[1.52]">{e.gloss}</p>
              <div className="lbl mt-3 text-mute">
                <span className="text-signal">→ </span>
                {e.querverweis}
              </div>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}

/* ------------------------------ Mechanik ------------------------------ */

export function Mechanik() {
  return (
    <Section nr="07" titel="Spielmechanik" legend="Zwölf Festlegungen · Rev. 0.4 · Wheel">
      <div className="grid grid-cols-1 gap-x-14 gap-y-8 md:grid-cols-2">
        {mechanik.map((m, i) => (
          <Reveal key={m.nr} delay={(i % 2) * 0.05}>
            <div className="flex gap-5 border-t border-ink/30 pt-4">
              <div className="num shrink-0 text-[12px] text-signal">{m.nr}</div>
              <div>
                <h3 className="font-display text-[17px] leading-tight tracking-[-0.02em]">
                  {m.titel}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-ink2">{m.text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------ Impressum ------------------------------ */

export function Impressum() {
  return (
    <footer className="border-t border-ink/45 bg-ink text-paper">
      <div className="mx-auto max-w-[1500px] px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <div className="lbl text-signal">§ 08 — Impressum</div>
            <h2 className="mt-4 font-display text-[clamp(30px,6vw,66px)] leading-[0.86] tracking-[-0.04em]">
              WENN MAN FRAGEN
              <br />
              MUSS, IST MAN ES
              <br />
              SCHON.
            </h2>
            <p className="gloss mt-6 max-w-[54ch] text-paper/70">
              Dieser Strand ist eine Designdokumentation zu IDApTIK — einem asymmetrischen
              Kooperationsspiel über Infiltration und Vertrauen, das man besser nicht haben
              sollte. Er steht in der Test-Drive-III-Tradition: fünf Etappen, echte Straßen,
              eine Zeit, die man schlagen will.
            </p>

            <div className="mt-9">
              <div className="lbl text-paper/50">Roadmap</div>
              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2">
                {roadmap.map((r, i) => (
                  <span key={r} className="flex items-center gap-2">
                    <span
                      className={`lbl border px-3 py-1.5 ${
                        i <= 1
                          ? "border-signal text-signal"
                          : "border-paper/25 text-paper/45"
                      }`}
                    >
                      {r}
                    </span>
                    {i < roadmap.length - 1 && <span className="text-paper/30">→</span>}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <div className="lbl lbl-rule border-paper/35 text-paper/50">Kolophon</div>
              <p className="mt-3 text-[13.5px] leading-[1.7] text-paper/72">
                Satz: Archivo Black für die Titel, Archivo für den Fließtext, IBM Plex Mono für
                alle Zahlen und Feldlegenden, Newsreader Italic als Stimme des Lexikons.
                Raster: zwölf Spalten, Hairline-Regeln, Feldbeschriftung nach Vorbild
                technischer DIN-Blätter. Platten: Natriumdampflicht, Beton, nasser Asphalt.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              {[
                ["Strand", "03 — Grenzgang"],
                ["Revision", "0.4 · Wheel"],
                ["Klasse", "Test Drive III"],
                ["Genre", "NDW / Post-Wall Industrial"],
                ["Lauf", "Fester Takt, 60 Hz"],
                ["Stand", "laufende Überarbeitung"],
              ].map(([k, v]) => (
                <div key={k}>
                  <div className="lbl border-t border-paper/35 pt-2 text-paper/50">{k}</div>
                  <div className="num mt-1.5 text-[12.5px]">{v}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <Stamp text="Kompromittiert" />
              <Stamp text="Nur für Fahrer & Q" tone="gruen" />
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-paper/20 pt-5">
          <span className="lbl text-paper/45">IDApTIK · Spielstrand 03 · Grenzgang</span>
          <span className="lbl text-paper/45">Aus grauer Städte Mauern</span>
          <span className="lbl text-paper/45">Ende des Dokuments</span>
        </div>
      </div>
    </footer>
  );
}
