export type Vehicle = {
  id: string;
  name: string;
  klasse: string;
  jahr: string;
  ps: number;
  kw: number;
  vmax: number;
  nullHundert: string;
  masse: number;
  antrieb: string;
  preis: string;
  bestand: string;
  note: string;
  eng: string;
  drive: { top: number; acc: number; grip: number };
};

export const vehicles: Vehicle[] = [
  {
    id: "353K",
    name: "Sachsender 353 K",
    klasse: "Zweitakt · Alltagskutsche",
    jahr: "1988",
    ps: 26,
    kw: 19,
    vmax: 105,
    nullHundert: "42,0 s",
    masse: 620,
    antrieb: "Front, 4-Gang",
    preis: "8.900 M",
    bestand: "unbegrenzt",
    note: "Übersteuert spät — und dann gar nicht mehr. Die Karosserie aus Baumwollharz gibt jedem Bordstein nach.",
    eng: "Understeers late, then not at all.",
    drive: { top: 108, acc: 0.3, grip: 0.36 },
  },
  {
    id: "W13",
    name: "Wartburg 1.3 „Tourist“",
    klasse: "Limousine · Streckenfahrzeug",
    jahr: "1990",
    ps: 58,
    kw: 43,
    vmax: 145,
    nullHundert: "19,0 s",
    masse: 920,
    antrieb: "Front, 5-Gang",
    preis: "22.400 M",
    bestand: "114 Stück",
    note: "Der ehrliche Mittelwert. Bremst gerade, schaltet hakig, verzeiht eine falsche Linie pro Etappe.",
    eng: "The honest mean. Forgives one wrong line per leg.",
    drive: { top: 146, acc: 0.5, grip: 0.58 },
  },
  {
    id: "K25",
    name: "Melzer & Sohn „Kurier 2.5“",
    klasse: "Kastenwagen · Transport",
    jahr: "1991",
    ps: 150,
    kw: 110,
    vmax: 212,
    nullHundert: "8,4 s",
    masse: 1240,
    antrieb: "Heck, 5-Gang",
    preis: "46.000 DM",
    bestand: "38 Stück",
    note: "Lang, hoch, hecklastig. Auf nassem Kopfsteinpflaster trägt die Ladung das Fahrzeug.",
    eng: "Long, tall, tail-happy. On wet setts the load drives the van.",
    drive: { top: 212, acc: 0.72, grip: 0.62 },
  },
  {
    id: "OGT",
    name: "Hansa-Technik „Ostwind GT“",
    klasse: "Coupé · Werkstattaufbau",
    jahr: "1992",
    ps: 265,
    kw: 195,
    vmax: 268,
    nullHundert: "6,2 s",
    masse: 1180,
    antrieb: "Allrad, 6-Gang",
    preis: "128.000 DM",
    bestand: "9 Stück",
    note: "Standfedernd, trocken, laut. Der einzige Wagen, mit dem die Kür der dritten Etappe ohne Bremsen geht.",
    eng: "Rigid, dry, loud. The only car that takes leg three's shortcut unbraked.",
    drive: { top: 268, acc: 0.88, grip: 0.82 },
  },
  {
    id: "P09",
    name: "Prototyp 09 „Envelope“",
    klasse: "Erprobungsträger · gesperrt",
    jahr: "1993",
    ps: 420,
    kw: 309,
    vmax: 305,
    nullHundert: "4,4 s",
    masse: 1450,
    antrieb: "Allrad, 6-Gang",
    preis: "nicht käuflich",
    bestand: "1 Stück",
    note: "Gebaut, um Verfolger abzuhängen, nicht um zu gewinnen. Bei Vollgas zählt jede Sitzung gegen Q.",
    eng: "Built to shake pursuers, not to win. At full throttle every session counts against Q.",
    drive: { top: 305, acc: 1.0, grip: 0.92 },
  },
];

export type Leg = {
  nr: string;
  von: string;
  nach: string;
  km: number;
  zeit: string;
  wetter: string;
  tageszeit: string;
  kuerzel: string;
  gefahr: string;
  note: string;
};

export const legs: Leg[] = [
  {
    nr: "01",
    von: "Lichtenberg, Rhinstraße",
    nach: "Fürstenwalde, Spree",
    km: 62,
    zeit: "00:48",
    wetter: "Nieselregen",
    tageszeit: "04:10 — Dämmerung",
    kuerzel: "Kiesweg am Klärwerk",
    gefahr: "Schwerlastverkehr, Straßenbahnkreuzung",
    note: "Die Etappe, auf der niemand zuschaut. Wer hier die Bordsteinkante mitnimmt, hat sie in Etappe 05 fehlen.",
  },
  {
    nr: "02",
    von: "Fürstenwalde",
    nach: "Eisenhüttenstadt, Hüttenhof",
    km: 74,
    zeit: "00:52",
    wetter: "Klar, stehender Nebel",
    tageszeit: "06:00 — Morgen",
    kuerzel: "Rollsplitt der Kokerei",
    gefahr: "Radaranlage der Werkschutz, Züge",
    note: "Zwei Bahnübergänge, ein Signal, das Q schalten muss. Versäumt er es, kostet es 40 Sekunden.",
  },
  {
    nr: "03",
    von: "Eisenhüttenstadt",
    nach: "Frankfurt (Oder), Oderbrücke",
    km: 58,
    zeit: "00:41",
    wetter: "Starkregen",
    tageszeit: "17:20 — Abend",
    kuerzel: "Deichkrone, 4,1 km ohne Leitplanke",
    gefahr: "Aquaplaning, Gegenverkehr, Wild",
    note: "Die teuerste Etappe im Schadensbudget. Der Kür ist nass immer schneller — und immer gefährlicher.",
  },
  {
    nr: "04",
    von: "Frankfurt (Oder)",
    nach: "Cottbus, Kraftwerk",
    km: 81,
    zeit: "01:02",
    wetter: "Ascheregen",
    tageszeit: "22:40 — Nacht",
    kuerzel: "Bandstraße des Kraftwerks",
    gefahr: "Werkverkehr, Sichtweite unter 60 m",
    note: "Hier entscheidet sich, ob Q das Netz liest oder nur rät. Die Kameras laufen auf einer eigenen Leitung.",
  },
  {
    nr: "05",
    von: "Cottbus",
    nach: "Jüterbog, Ausfahrt 09",
    km: 69,
    zeit: "00:46",
    wetter: "Schnee, Fahrbahn vereist",
    tageszeit: "03:00 — Nacht",
    kuerzel: "Alte Militärpiste, 6,8 km",
    gefahr: "Straßensperren, Kontrollpunkt, Eis",
    note: "Die letzte Ausfahrt. Fünf Sperren, ein Kontrollpunkt, und ein Tor, das nur Q öffnen kann.",
  },
];

export type Case = {
  id: string;
  titel: string;
  untertitel: string;
  lage: string;
  auftrag: string[];
  epistemik: string;
  risiken: string[];
  fehlschlag: string;
  honorar: string;
  dauer: string;
  status: "offen" | "aktiv" | "gesperrt";
};

export const cases: Case[] = [
  {
    id: "03-A",
    titel: "Schwarzfahrt",
    untertitel: "Drei Ladungen, eine Nacht, kein Papier",
    lage: "Ein Transport, der auf keiner Liste steht, fährt um 04:10 aus Lichtenberg los. Jessica sitzt im Fahrzeug. Q sitzt in einem Keller in Weißensee, an einem Anschluss, der formal nicht existiert.",
    auftrag: [
      "Etappe 01–02 ohne Kontrollpunkt passieren",
      "Den Werkschutz-Radarstandort umfahren oder blind schalten",
      "An der Kokerei 90 Sekunden Standzeit einhalten, ohne den Motor abzustellen",
      "Ausfahrt 09 vor dem Wechsel der Schicht erreichen",
    ],
    epistemik:
      "Jessica sieht die Straße, die Beleuchtung und die Bremslichter vor sich. Q sieht Topologie, Sitzungen und die Kameras — aber niemals die Fahrbahn. Kein Bildschirm zeigt beides.",
    risiken: [
      "Radarfallen schreiben in die Leitstelle, nicht auf den Fahrer",
      "Zu hohe Wärme zieht Verfolger an, bevor Jessica sie sieht",
      "Q verliert bei Überlast die Sitzung und damit den Zugriff für 20 Sekunden",
    ],
    fehlschlag:
      "Kontrollpunkt erreicht → Konfiskation. Strecke verlassen und nicht zurück innerhalb von 30 s → Abbruch. Schaden über 90 % → Liegengelassen.",
    honorar: "42.000 DM + Freigabe „Kurier 2.5“",
    dauer: "18–24 min",
    status: "aktiv",
  },
  {
    id: "03-B",
    titel: "Leitstelle",
    untertitel: "Wer die Ampel hält, hält den Verkehr",
    lage: "Die Verkehrsleitstelle des Bezirks steuert 312 Signalanlagen über ein sternförmiges Netz. Ein einzelnes Gerät am Rand ist über eine alte Modemleitung angebunden. Genau dieses Gerät ist der Eingang.",
    auftrag: [
      "Vom Modem-Gerät aus die Zone LAN erreichen (traceroute, 4 Sprünge)",
      "Die Signalgruppe 12 für 60 Sekunden auf Dauerrot für den Verfolger legen",
      "Drei Kameras der Ringstraße blind schalten, ohne die Nachbarschleife zu verlieren",
      "Jessica durch die Ringstraße bringen, bevor die Sitzung abläuft",
    ],
    epistemik:
      "Q greift an der Perspektive des kompromittierten Geräts an — jede Sitzungskette verschiebt den Blickpunkt. Jessica bemerkt jede Entscheidung erst als Verhalten der Welt: eine Schranke, die aufgeht. Ein Licht, das ausgeht.",
    risiken: [
      "Jede SSH-Sitzungskette hinterlässt eine Spur in der Ereignisquelle",
      "Gegenmaßnahmen reagieren auf Störung, nicht auf Fahrer",
      "DNS-Auflösung verrät den echten Standort der Leitstelle",
    ],
    fehlschlag:
      "Sitzungskette bricht → Q ist 20 s blind. Wärme über 85 → automatische Sperre aller Signalanlagen.",
    honorar: "68.000 DM + Zugang Zone EXTERNAL",
    dauer: "22–30 min",
    status: "offen",
  },
  {
    id: "03-C",
    titel: "Grenzgang",
    untertitel: "Fünf Etappen, ein Tor, kein zweiter Versuch",
    lage: "Der Fall, auf den die ersten beiden hinarbeiten. Ein einziger Lauf von Lichtenberg nach Jüterbog, 344 km, mit allem, was in den Akten steht: Wetter, Verfolger, Sperren und ein Tor, das sich nur von innen öffnen lässt.",
    auftrag: [
      "Alle fünf Etappen am Stück fahren (kein Speicherstand zwischen den Etappen)",
      "Mindestens einen Kür pro Etappe nehmen",
      "Wärme am Ende unter 40 halten",
      "Das Tor in Jüterbog öffnen und 60 Sekunden vor dem Schichtwechsel passieren",
    ],
    epistemik:
      "Erst hier zeigt der Strand sein Prinzip: Jessica und Q teilen die Zeit, aber nie die Sicht. Wer beide Bildschirme liest, spielt zwei Spiele. Wer nur eines liest, verliert.",
    risiken: [
      "Schaden wird über den gesamten Lauf nicht repariert",
      "Strafzettel addieren Sekunden auf die Gesamtzeit",
      "Ein verlorener Kür kostet die Freigabe des Prototyps",
    ],
    fehlschlag: "Ein Abbruch setzt den gesamten Lauf zurück. Neun Schwierigkeitsstufen, kein Rettungsnetz.",
    honorar: "Freigabe „Prototyp 09 Envelope“ + Name im Lexikon",
    dauer: "48–62 min",
    status: "gesperrt",
  },
];

export type Entry = {
  term: string;
  kategorie: "WELT" | "NETZ" | "MUSIK" | "MASCHINE";
  gloss: string;
  querverweis: string;
};

export const lexikon: Entry[] = [
  {
    term: "Aus grauer Städte Mauern",
    kategorie: "MUSIK",
    gloss:
      "Die Artikelserie, die der Sache ihren Namen gab. Alfred Hilsberg schrieb sie für Sounds, Oktober bis Dezember 1979, und meinte damit nicht eine Stilrichtung, sondern einen Ort: die graue Wand, aus der etwas herauskommt.",
    querverweis: "Neue Deutsche Welle",
  },
  {
    term: "Doppelbuffer",
    kategorie: "NETZ",
    gloss:
      "Zwei feste Zustandspuffer, die sich abwechselnd committen und primen lassen. Die Interpolation läuft nur im Bild, nie in der Wahrheit des Spiels — deshalb sieht der Lauf auf jedem Rechner gleich aus.",
    querverweis: "Fixer Takt",
  },
  {
    term: "Einstürzende Neubauten",
    kategorie: "MUSIK",
    gloss:
      "Berlin, 1980. Bohrmaschinen, Blech und Beton als Instrument. Die Band hat der Welt beigebracht, dass ein Gebäude auch ein Schlagzeug sein kann — die Tonspur der Etappen 04 und 05.",
    querverweis: "Bandstraße",
  },
  {
    term: "Envelope",
    kategorie: "MASCHINE",
    gloss:
      "Erste auslieferbare Hülle des Spiels: Bewegung, Türen, Aufzüge, erste Kunst, dokumentierte Mechanik. Im Strand ist daraus ein Fahrzeugname geworden — der Prototyp 09.",
    querverweis: "Prototyp 09",
  },
  {
    term: "Ereignisquelle",
    kategorie: "NETZ",
    gloss:
      "Der Zustand wird nicht gespeichert, sondern abgeleitet: jede Aktion ist ein Ereignis in einer Folge. Ein Lauf ist damit immer auch ein Protokoll — und ein Protokoll kann man abspielen.",
    querverweis: "Sofortwiederholung",
  },
  {
    term: "Fixer Takt",
    kategorie: "NETZ",
    gloss:
      "Feste Zeitschritte, aufgehäuft und als ganze Schritte ausgewertet, mit einer Render-Restezeit für die Zwischenbilder. Eine Schutzfunktion verhindert, dass das System bei Verzögerung in den Taktsturz gerät.",
    querverweis: "Doppelbuffer",
  },
  {
    term: "Grenzübergang",
    kategorie: "WELT",
    gloss:
      "Ein Ort, an dem Papier mehr wog als Motoren. Seit 1990 stehen die Schranken hoch und die Bude leer — und trotzdem bremst jeder, der hier durchfährt. Im Strand ist der Übergang ein Feind, den man nicht besiegt, nur liest.",
    querverweis: "Kontrollpunkt",
  },
  {
    term: "Kompromittiert",
    kategorie: "WELT",
    gloss:
      "Zustand nach dem ersten Zugriff. Wer fragen muss, ob er schon kompromittiert ist, hat die Frage beantwortet. Die rote Klammer oben auf jedem Blatt dieses Dokuments ist kein Schmuck.",
    querverweis: "Pivot",
  },
  {
    term: "Kontrollpunkt",
    kategorie: "MASCHINE",
    gloss:
      "Feste Sperre mit Schichtwechsel. Sie lässt sich nicht überfahren, nur umfahren oder öffnen — und das Öffnen ist eine Handlung des Hackers, nicht des Fahrers.",
    querverweis: "Schranke",
  },
  {
    term: "Neue Deutsche Welle",
    kategorie: "MUSIK",
    gloss:
      "Deutsch gesungene Musik zwischen Minimal-Synth und industriellem Lärm: DAF, Trio, Fehlfarben, Neonbabies, Nena. Der Strand benutzt sie nicht als Nostalgie, sondern als Taktgeber — jede Etappe hat ihren Sender.",
    querverweis: "Radio",
  },
  {
    term: "Pivot",
    kategorie: "NETZ",
    gloss:
      "Der Angriff aus der Perspektise des bereits übernommenen Rechners. Jede Sitzungskette verschiebt den Blickpunkt, und jeder Blickpunkt verrät, was man vorher nicht sehen konnte.",
    querverweis: "Zone",
  },
  {
    term: "Plattenbau",
    kategorie: "WELT",
    gloss:
      "Giebelbeton, Plattenfugen, ein Fensterreihenraster, das im Rückspiegel wie ein Zählwerk aussieht. In Etappe 01 stehen sie so dicht an der Fahrbahn, dass man die Wäsche hört.",
    querverweis: "Bandstraße",
  },
  {
    term: "Radio",
    kategorie: "MASCHINE",
    gloss:
      "Fünf Sender, umschaltbar, mit Lesetext auf dem Armaturenbrett. Der Sender ändert nichts an der Physik — aber alles daran, wie sich 200 km/h anfühlen.",
    querverweis: "Neue Deutsche Welle",
  },
  {
    term: "Schranke",
    kategorie: "MASCHINE",
    gloss:
      "Das einzige Hindernis im Strand, das man nicht ausweichen kann. Sie öffnet sich auf Tastendruck — nur nicht auf dem des Fahrers.",
    querverweis: "Kontrollpunkt",
  },
  {
    term: "Sicherheitsschleife",
    kategorie: "NETZ",
    gloss:
      "Der geschlossene Kreis aus Kameras, Sensoren und Meldern, der eine Anlage überwacht. Wer sie stört, merkt es an der Gegenmaßnahme: Das Netz wehrt sich, es schläft nicht.",
    querverweis: "Wärme",
  },
  {
    term: "Sofortwiederholung",
    kategorie: "MASCHINE",
    gloss:
      "Weil der Lauf eine Ereignisfolge ist, ist die Wiederholung kein Video, sondern der Lauf selbst — mit denselben Zufällen, derselben Physik, demselben Fehler an derselben Stelle.",
    querverweis: "Ereignisquelle",
  },
  {
    term: "Wärme",
    kategorie: "MASCHINE",
    gloss:
      "Die Aufmerksamkeit, die man sich gekauft hat. Sie steigt mit Tempo, Schaden, gestörten Kameras und geöffneten Schranken — und sie fällt nur durch Zeit, nicht durch Mut.",
    querverweis: "Sicherheitsschleife",
  },
  {
    term: "Zone",
    kategorie: "NETZ",
    gloss:
      "LAN, VLAN, EXTERNAL — drei Wahrheiten über dasselbe Gebäude. Der Fahrer bewegt sich durch die Welt, der Hacker durch die Zonen; beide nennen es Fortschritt.",
    querverweis: "Pivot",
  },
];

export type Mechanic = { nr: string; titel: string; text: string };

export const mechanik: Mechanic[] = [
  {
    nr: "01",
    titel: "Fixer Takt, interpoliertes Bild",
    text: "Der Lauf läuft in festen Zeitschritten; das Bild wird dazwischen interpoliert. Damit ist ein Rechenlauf auf jedem Rechner derselbe Lauf — Voraussetzung für Wiederholung, Wettkampf und Fehlerberichte.",
  },
  {
    nr: "02",
    titel: "Zwei Blicke, kein gemeinsames Bild",
    text: "Der Fahrer sieht die Straße, der Hacker sieht die Topologie. Weder Karte noch Kamerabild werden geteilt. Alle Absprachen laufen über Sprachkanal und über das, was die Welt zurückgibt.",
  },
  {
    nr: "03",
    titel: "Wärme statt Lebenspunkte",
    text: "Wärme ist die Aufmerksamkeit des Netzes. Bei 60 beginnt die Verfolgung, bei 85 schließt die Leitstelle alle Schleifen, bei 100 ist der Lauf beendet. Sie fällt langsam und nur ohne Störung.",
  },
  {
    nr: "04",
    titel: "Schaden als Budget",
    text: "Schaden wird nicht repariert, nur verwaltet. Jede Etappe hat ein Schadensbudget; wer es vorher ausgibt, fährt die fünfte mit einem Fahrzeug, das sich nicht mehr anfühlt.",
  },
  {
    nr: "05",
    titel: "Kraftstoff und Standzeit",
    text: "Tanken kostet Zeit, nicht Geld. Standzeiten sind die einzige Gelegenheit des Hackers, eine Sitzungskette ohne Druck aufzubauen.",
  },
  {
    nr: "06",
    titel: "Wetter und Tageszeit",
    text: "Klar, Niesel, Starkregen, Nebel, Ascheregen, Schnee — dazu Dämmerung, Tag, Nacht. Beides verändert Griff, Sichtweite und die Reichweite der Kameras des Hackers.",
  },
  {
    nr: "07",
    titel: "Fünf Etappen, mehrere Wege",
    text: "Jede Etappe bietet mindestens zwei Straßen und einen Kür, der nicht auf der Karte steht. Die Rückkehr auf die Straße ist jederzeit möglich — freiwillig und gegen Zeitverlust.",
  },
  {
    nr: "08",
    titel: "Strafzettel addieren Sekunden",
    text: "Radaranlagen und Kontrollpunkte schreiben nicht Geld, sondern Zeit. Die Wertung am Ende einer Etappe ist eine Zahl in Minuten und Sekunden, wie bei einem Test-Drive-Lauf.",
  },
  {
    nr: "09",
    titel: "Neun Schwierigkeitsstufen",
    text: "Stufe 1 bis 3 mit Automatik, ab Stufe 4 Handschaltung, ab Stufe 7 ohne Korrekturhilfen und mit gegenmaßnahmen, die aus der Ereignisquelle lernen.",
  },
  {
    nr: "10",
    titel: "Sofortwiederholung",
    text: "Jeder Lauf lässt sich von hinten abspielen — einschließlich der Entscheidungen des Hackers, die der Fahrer im Moment gar nicht gesehen hat.",
  },
  {
    nr: "11",
    titel: "Funk und Lesetext",
    text: "Fünf Sender mit eigenem Programm, umschaltbar am Armaturenbrett. Der Lesetext ist die einzige Stelle, an der das Spiel dem Fahrer einen Satz anbietet, ohne ihn zu stören.",
  },
  {
    nr: "12",
    titel: "Chase-Car und Zoom",
    text: "Die Verfolgeransicht lässt sich um 360 Grad drehen und zoomen — eine Perspektive für den Fahrer, und die einzige, die beide Spieler gleichzeitig sehen dürfen.",
  },
];

export const radio = [
  { k: "S1", sender: "Sender Grau", text: "„Da Da Da“ · Trio", ton: "Minimal, trocken, 120 bpm" },
  { k: "S2", sender: "Hüllenstadt", text: "„Ein Jahr (Es geht voran)“ · Fehlfarben", ton: "Post-Punk, kalt" },
  { k: "S3", sender: "Blech & Beton", text: "„Halber Mensch“ · Einstürzende Neubauten", ton: "Industrie, metallisch" },
  { k: "S4", sender: "Ost-Mixer", text: "„Der Mussolini“ · DAF", ton: "EBM, martialisch" },
  { k: "S5", sender: "UKW Weißensee", text: "„Nur geträumt“ · Neonbabies", ton: "Synth, verhallt" },
];

export const roadmap = [
  "Envelope",
  "Wheel",
  "Skateboard",
  "Bicycle",
  "Chassis",
  "Motorcycle",
  "Computer Game",
];
