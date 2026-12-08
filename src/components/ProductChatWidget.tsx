import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquareText,
  X,
  Send,
  RotateCcw,
  Sparkles,
  Calculator,
  MapPin,
  Building2,
  Layers,
  Hammer,
  Phone,
  Bot,
  User,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useLanguage } from '../context/LanguageContext';
import { Language } from '../i18n/types';
import { ProductCategory } from '../types/shop';

type ChatActionType =
  | 'calc'
  | 'catalog_kratki'
  | 'catalog_obrzeza'
  | 'catalog_akcesoria'
  | 'partners'
  | 'b2b_quote'
  | 'install_guide'
  | 'call_hotline';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  actions?: ChatActionType[];
  timestamp: string;
}

const normalize = (input: string): string =>
  input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l');

const getTimeString = (): string => {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

interface ReplyPayload {
  text: string;
  actions: ChatActionType[];
}

function buildReply(rawInput: string, lang: Language, isLoggedIn: boolean): ReplyPayload {
  const q = normalize(rawInput);

  // 1. Check if the user entered an area in m² (e.g. "50 m2", "120m²", "80 metrow", "60 sqm")
  const areaMatch = q.match(/(\d+(?:[.,]\d+)?)\s*(?:m2|m²|m\^2|metr\w*|sqm|qm|quadratmeter)/);
  if (areaMatch) {
    const area = Math.max(1, parseFloat(areaMatch[1].replace(',', '.')));
    const isHeavy = /(tir|ciezar|straz|pozar|h50|truck|hgv|fire|lkw|feuerwehr|schwer|camion|bombero|pesad)/.test(q);
    const isGarden = /(ogrod|sciezk|skarp|pies|h30|garden|path|slope|garten|weg|boschung|jardin|sendero|talud)/.test(q);

    const model = isHeavy
      ? { name: 'Oplast H50 Heavy', height: 50, capacity: '450 t/m²', perPallet: 160, weight: 1.85 }
      : isGarden
      ? { name: 'Oplast H30', height: 30, capacity: '160 t/m²', perPallet: 240, weight: 1.15 }
      : { name: 'Oplast H40', height: 40, capacity: '250 t/m²', perPallet: 200, weight: 1.4 };

    const pieces = Math.ceil(area * 4.4 * 1.05);
    const pallets = (pieces / model.perPallet).toFixed(1);
    const totalWeight = Math.round(pieces * model.weight);
    const fillerM3 = (area * (model.height / 1000) * 0.88).toFixed(1);
    const geoRolls = Math.ceil(area / 50);

    const actions: ChatActionType[] =
      area >= 90
        ? ['calc', 'b2b_quote', 'catalog_kratki']
        : ['calc', 'partners', 'catalog_kratki'];

    if (lang === 'en') {
      return {
        text:
          `Quick calculation for ${area} m² (${model.name} — ${model.capacity}):\n` +
          `• Grids needed (incl. 5% cutting reserve): ${pieces} pcs\n` +
          `• Logistics: approx. ${pallets} pallets (~${totalWeight} kg)\n` +
          `• Gravel / soil infill (88% open cells): ~${fillerM3} m³\n` +
          `• Geotextile 150g/m² (50 m² rolls): ${geoRolls} roll(s)\n\n` +
          `Want to add borders (Eko-Bord) or fine-tune dimensions? Open the full m² calculator below.`,
        actions,
      };
    }
    if (lang === 'de') {
      return {
        text:
          `Schnellberechnung für ${area} m² (${model.name} – ${model.capacity}):\n` +
          `• Benötigte Gitter (inkl. 5% Verschnitt): ${pieces} Stk.\n` +
          `• Logistik: ca. ${pallets} Paletten (~${totalWeight} kg)\n` +
          `• Splitt- / Bodenverfüllung (88% Waben): ca. ${fillerM3} m³\n` +
          `• Geovlies 150g/m² (50 m² Rollen): ${geoRolls} Rolle(n)\n\n` +
          `Für Rasenkanten (Eko-Bord) und exakte Maße öffnen Sie direkt den Flächenrechner.`,
        actions,
      };
    }
    if (lang === 'es') {
      return {
        text:
          `Cálculo rápido para ${area} m² (${model.name} — ${model.capacity}):\n` +
          `• Celosías necesarias (con 5% de reserva): ${pieces} uds.\n` +
          `• Logística: aprox. ${pallets} palets (~${totalWeight} kg)\n` +
          `• Relleno de grava o tierra (88% celdas): ~${fillerM3} m³\n` +
          `• Geotextil 150 g/m² (rollos de 50 m²): ${geoRolls} rollo(s)\n\n` +
          `Si quieres añadir bordillos Eko-Bord o ajustar dimensiones, abre la calculadora completa.`,
        actions,
      };
    }
    return {
      text:
        `Szybkie wyliczenie dla ${area} m² (rekomendowany model: ${model.name} — ${model.capacity}):\n` +
        `• Liczba kratek (z 5% zapasem na docinki): ${pieces} szt.\n` +
        `• Logistyka: ok. ${pallets} palet (~${totalWeight} kg)\n` +
        `• Wypełnienie grysem lub ziemią (88% komór): ok. ${fillerM3} m³\n` +
        `• Geowłóknina 150g/m² (rolki po 50 m²): ${geoRolls} rol.\n\n` +
        `Możesz też otworzyć pełny kalkulator m², aby od razu dobrać obrzeża Eko-Bord i kotwy.`,
      actions,
    };
  }

  // 2. Compare models (H30 vs H40 vs H50)
  if (/(porown|roznic|ktora|jaki model|compare|difference|which grid|which model|vergleich|unterschied|welches|comparar|diferencia|cual elegir|modelos)/.test(q)) {
    if (lang === 'en') {
      return {
        text:
          `Comparison of Oplast Garden eco-grids (all 50×50 cm, 4.4 pcs/m², 100% recycled PP/PE):\n\n` +
          `• Oplast H30 (30 mm | 160 t/m²): Pedestrian paths, gardens, terraces & slopes. Needs 25% less gravel. 240 pcs/pallet (54.5 m²).\n` +
          `• Oplast H40 (40 mm | 250 t/m² — Bestseller): Passenger car driveways, parking lots, up to 16t axle load. 200 pcs/pallet (45.4 m²).\n` +
          `• Oplast H50 Heavy (50 mm | 450 t/m²): Trucks (HGV), fire lanes, logistics yards, up to 20t axle load. 160 pcs/pallet (36.3 m²).`,
        actions: ['catalog_kratki', 'calc'],
      };
    }
    if (lang === 'de') {
      return {
        text:
          `Vergleich der Oplast Garden Rasengitter (alle 50×50 cm, 4,4 Stk./m², 100% recyceltes PP/PE):\n\n` +
          `• Oplast H30 (30 mm | 160 t/m²): Gartenwege, Terrassen & Böschungen. 25% weniger Kiesbedarf. 240 Stk./Palette (54,5 m²).\n` +
          `• Oplast H40 (40 mm | 250 t/m² – Bestseller): PKW-Einfahrten & Parkplätze bis 16t Achslast. 200 Stk./Palette (45,4 m²).\n` +
          `• Oplast H50 Heavy (50 mm | 450 t/m²): LKW, Feuerwehrzufahrten & Logistik bis 20t Achslast. 160 Stk./Palette (36,3 m²).`,
        actions: ['catalog_kratki', 'calc'],
      };
    }
    if (lang === 'es') {
      return {
        text:
          `Comparativa de celosías Oplast Garden (todas 50×50 cm, 4,4 uds./m², 100% PP/PE reciclado):\n\n` +
          `• Oplast H30 (30 mm | 160 t/m²): Senderos peatonales, jardines y taludes. 25% menos grava. 240 uds./palet (54,5 m²).\n` +
          `• Oplast H40 (40 mm | 250 t/m² — Más vendida): Aparcamientos y accesos de coches hasta 16 t/eje. 200 uds./palet (45,4 m²).\n` +
          `• Oplast H50 Heavy (50 mm | 450 t/m²): Camiones TIR, vías de bomberos y logística hasta 20 t/eje. 160 uds./palet (36,3 m²).`,
        actions: ['catalog_kratki', 'calc'],
      };
    }
    return {
      text:
        `Porównanie modeli kratek Oplast Garden (wszystkie 50×50 cm, 4,4 szt./m², 100% recykling PP/PE):\n\n` +
        `• Oplast H30 (30 mm | 160 t/m²): ścieżki ogrodowe, tarasy i skarpy. Wymaga 25% mniej kruszywa. 240 szt./paleta (54,5 m²).\n` +
        `• Oplast H40 (40 mm | 250 t/m² — Bestseller): podjazdy przydomowe i parkingi osobowe (oś do 16 t). 200 szt./paleta (45,4 m²).\n` +
        `• Oplast H50 Heavy (50 mm | 450 t/m²): transport ciężki TIR, drogi pożarowe i place manewrowe (oś do 20 t). 160 szt./paleta (36,3 m²).`,
      actions: ['catalog_kratki', 'calc'],
    };
  }

  // 3. Heavy duty / H50 / trucks / fire roads
  if (/(h50|heavy|tir|ciezar|straz|pozar|drogow|helikopter|truck|hgv|fire|lkw|feuerwehr|schwerlast|camion|bombero|pesad)/.test(q)) {
    if (lang === 'en') {
      return {
        text:
          `For heavy trucks, logistics depots, and fire access lanes, choose Oplast H50 Heavy:\n` +
          `• Load capacity: up to 450 t/m² (20t axle load)\n` +
          `• Dimensions: 500 × 500 × 50 mm (5 mm reinforced wall, 1.85 kg/pc)\n` +
          `• Pallet: 160 pcs (~36.3 m², ~310 kg)\n` +
          `• Certified: KDWU & PZH documentation for official building inspections.`,
        actions: ['catalog_kratki', 'b2b_quote', 'calc'],
      };
    }
    if (lang === 'de') {
      return {
        text:
          `Für LKW-Verkehr, Logistikflächen und Feuerwehrzufahrten empfehlen wir Oplast H50 Heavy:\n` +
          `• Tragfähigkeit: bis 450 t/m² (20t Achslast)\n` +
          `• Maße: 500 × 500 × 50 mm (5 mm verstärkte Wandstärke, 1,85 kg/Stk.)\n` +
          `• Palette: 160 Stk. (~36,3 m², ~310 kg)\n` +
          `• Zertifiziert: KDWU & PZH für Bauabnahmen.`,
        actions: ['catalog_kratki', 'b2b_quote', 'calc'],
      };
    }
    if (lang === 'es') {
      return {
        text:
          `Para camiones pesados, zonas logísticas y accesos de bomberos recomendamos Oplast H50 Heavy:\n` +
          `• Resistencia: hasta 450 t/m² (carga por eje de 20 t)\n` +
          `• Dimensiones: 500 × 500 × 50 mm (pared reforzada de 5 mm, 1,85 kg/ud.)\n` +
          `• Palet: 160 uds. (~36,3 m², ~310 kg)\n` +
          `• Certificación KDWU y PZH lista para inspecciones de obra.`,
        actions: ['catalog_kratki', 'b2b_quote', 'calc'],
      };
    }
    return {
      text:
        `Pod transport ciężki (TIR), place manewrowe i drogi pożarowe idealnym wyborem jest Oplast H50 Heavy:\n` +
        `• Nośność: do 450 t/m² (nacisk na oś aż 20 ton)\n` +
        `• Wymiary: 500 × 500 × 50 mm (pogrubiona ścianka 5 mm, waga 1,85 kg/szt.)\n` +
        `• Paleta przemysłowa: 160 szt. (~36,3 m², waga ~310 kg)\n` +
        `• Pełna dokumentacja KDWU i atest PZH pod odbiory budowlane i strażackie.`,
      actions: ['catalog_kratki', 'b2b_quote', 'calc'],
    };
  }

  // 4. Car driveway / H40 / parking
  if (/(h40|podjazd|auto|samochod|parking|osobow|driveway|car|einfahrt|pkw|stellplatz|coche|aparcamiento|entrada)/.test(q)) {
    if (lang === 'en') {
      return {
        text:
          `For residential driveways and passenger car parking, our bestseller is Oplast H40:\n` +
          `• Load capacity: up to 250 t/m² (16t axle load — easily handles SUVs & vans)\n` +
          `• Dimensions: 500 × 500 × 40 mm (4.4 pcs/m², 1.4 kg/pc)\n` +
          `• 88% biologically active surface — works with gravel (8–16 mm) or grass\n` +
          `• Colors: Black (100% recycled) and Garden Green | 200 pcs/pallet (~45.4 m²).`,
        actions: ['calc', 'catalog_kratki', 'partners'],
      };
    }
    if (lang === 'de') {
      return {
        text:
          `Für Hauseinfahrten und PKW-Parkplätze ist unser Bestseller das Modell Oplast H40:\n` +
          `• Tragfähigkeit: bis 250 t/m² (16t Achslast — problemlos für SUVs & Transporter)\n` +
          `• Maße: 500 × 500 × 40 mm (4,4 Stk./m², 1,4 kg/Stk.)\n` +
          `• 88% versickerungsfähige Fläche — für Splitt (8–16 mm) oder Rasen\n` +
          `• Farben: Schwarz & Gartengrün | 200 Stk./Palette (~45,4 m²).`,
        actions: ['calc', 'catalog_kratki', 'partners'],
      };
    }
    if (lang === 'es') {
      return {
        text:
          `Para accesos residenciales y aparcamiento de coches, nuestro modelo más vendido es Oplast H40:\n` +
          `• Resistencia: hasta 250 t/m² (eje de 16 t — ideal para coches, SUVs y furgonetas)\n` +
          `• Dimensiones: 500 × 500 × 40 mm (4,4 uds./m², 1,4 kg/ud.)\n` +
          `• 88% superficie permeable — apta para grava (8–16 mm) o césped\n` +
          `• Colores: Negro reciclado y Verde Jardín | 200 uds./palet (~45,4 m²).`,
        actions: ['calc', 'catalog_kratki', 'partners'],
      };
    }
    return {
      text:
        `Na podjazd przydomowy i parking dla aut osobowych (oraz dostawczych do 3,5t) najlepszym wyborem jest bestseller Oplast H40:\n` +
        `• Nośność: do 250 t/m² (nacisk na oś 16 ton)\n` +
        `• Wymiary: 500 × 500 × 40 mm (4,4 szt./m², waga 1,4 kg/szt.)\n` +
        `• 88% powierzchni biologicznie czynnej — pod grys 8–16 mm lub trawnik\n` +
        `• Kolory: Czarny i Zielony | Paleta: 200 szt. (~45,4 m²).`,
      actions: ['calc', 'catalog_kratki', 'partners'],
    };
  }

  // 5. Garden / H30 / slopes / paths
  if (/(h30|ogrod|sciezk|skarp|taras|alej|rower|garden|path|slope|terrace|garten|weg|boschung|terrasse|jardin|sendero|talud|terraza)/.test(q)) {
    if (lang === 'en') {
      return {
        text:
          `For garden paths, gravel terraces, pedestrian trails, and slope stabilization, choose Oplast H30:\n` +
          `• Load capacity: up to 160 t/m² | Low 30 mm profile (saves 25% gravel/soil)\n` +
          `• Dimensions: 500 × 500 × 30 mm (4.4 pcs/m², 240 pcs/pallet = 54.5 m²)\n` +
          `• Tip for slopes: secure H30 grids using our 24 cm extended anchoring pins.`,
        actions: ['catalog_kratki', 'catalog_akcesoria', 'calc'],
      };
    }
    if (lang === 'de') {
      return {
        text:
          `Für Gartenwege, Kiesterrassen, Fußwege und Böschungen empfehlen wir Oplast H30:\n` +
          `• Tragfähigkeit: bis 160 t/m² | Niedriges 30-mm-Profil (25% weniger Kies nötig)\n` +
          `• Maße: 500 × 500 × 30 mm (4,4 Stk./m², 240 Stk./Palette = 54,5 m²)\n` +
          `• Tipp für Hänge: Mit unseren 24 cm langen Erdnägeln sicher verankern.`,
        actions: ['catalog_kratki', 'catalog_akcesoria', 'calc'],
      };
    }
    if (lang === 'es') {
      return {
        text:
          `Para caminos de jardín, terrazas de grava y estabilización de taludes recomendamos Oplast H30:\n` +
          `• Resistencia: hasta 160 t/m² | Perfil bajo de 30 mm (ahorra un 25% de grava)\n` +
          `• Dimensiones: 500 × 500 × 30 mm (4,4 uds./m², 240 uds./palet = 54,5 m²)\n` +
          `• Consejo para taludes: fíjala con nuestros clavos largos de anclaje de 24 cm.`,
        actions: ['catalog_kratki', 'catalog_akcesoria', 'calc'],
      };
    }
    return {
      text:
        `Na ścieżki ogrodowe, tarasy żwirowe, alejki i umocnienie skarp świetnie sprawdzi się Oplast H30:\n` +
        `• Nośność: do 160 t/m² | Niski profil 30 mm (25% mniej kruszywa do zasypania!)\n` +
        `• Wymiary: 500 × 500 × 30 mm (4,4 szt./m², paleta 240 szt. = 54,5 m²)\n` +
        `• Wskazówka na skarpy: warto zakotwić kratki naszymi długimi kotwami 24 cm.`,
      actions: ['catalog_kratki', 'catalog_akcesoria', 'calc'],
    };
  }

  // 6. Borders / Edging / Eko-Bord
  if (/(obrzez|eko-bord|ekobord|kostk|kraweznik|border|edging|paver|rasenkant|bordkant|pflaster|bordillo|adoquin|borde)/.test(q)) {
    if (lang === 'en') {
      return {
        text:
          `Our flexible Oplast Eko-Bord edgings (1 m sections with click joints) bend easily into curves without concrete:\n` +
          `• Eko-Bord 45 (45 mm): lawns, bark, gravel & pavers up to 6 cm (600 pcs/pallet)\n` +
          `• Eko-Bord 58 (58 mm): 6–8 cm pavers & Oplast H40/H50 parking grids (500 pcs/pallet)\n` +
          `• Eko-Bord 78 Heavy (78 mm): heavy 8–10 cm pavers & driveways — replaces concrete kerbs (350 pcs/pallet)\n\n` +
          `Install with 3–5 Oplast plastic anchors (18 cm or 24 cm) per meter.`,
        actions: ['catalog_obrzeza', 'catalog_akcesoria'],
      };
    }
    if (lang === 'de') {
      return {
        text:
          `Unsere flexiblen Oplast Eko-Bord Rasenkanten (1 m Länge mit Klickverbindung) formen Geraden und Kurven ohne Beton:\n` +
          `• Eko-Bord 45 (45 mm): Rasen, Rindenmulch, Kies & Pflaster bis 6 cm (600 Stk./Palette)\n` +
          `• Eko-Bord 58 (58 mm): Pflaster 6–8 cm & Oplast H40/H50 Gitter (500 Stk./Palette)\n` +
          `• Eko-Bord 78 Heavy (78 mm): schwere Steine 8–10 cm — Alternative zu Betonborden (350 Stk./Palette)\n\n` +
          `Befestigung mit 3–5 Oplast Erdnägeln (18 cm oder 24 cm) pro Meter.`,
        actions: ['catalog_obrzeza', 'catalog_akcesoria'],
      };
    }
    if (lang === 'es') {
      return {
        text:
          `Los bordillos flexibles Oplast Eko-Bord (tramos de 1 m con cierre clic) permiten líneas rectas y curvas sin hormigón:\n` +
          `• Eko-Bord 45 (45 mm): césped, grava y adoquines de hasta 6 cm (600 uds./palet)\n` +
          `• Eko-Bord 58 (58 mm): adoquines de 6–8 cm y celosías Oplast H40/H50 (500 uds./palet)\n` +
          `• Eko-Bord 78 Heavy (78 mm): adoquines gruesos de 8–10 cm, alternativa a bordillos de hormigón (350 uds./palet)\n\n` +
          `Se fijan con 3–5 clavos plásticos Oplast (18 cm o 24 cm) por metro.`,
        actions: ['catalog_obrzeza', 'catalog_akcesoria'],
      };
    }
    return {
      text:
        `Elastyczne obrzeża Oplast Eko-Bord (odcinki 1 m z zamkiem zatrzaskowym) pozwalają na formowanie łuków i prostych bez betonowania:\n` +
        `• Eko-Bord 45 (45 mm): trawnik, kora, grys i kostka do 6 cm (600 szt./paleta)\n` +
        `• Eko-Bord 58 (58 mm): kostka 6–8 cm oraz idealne zamknięcie kratek Oplast H40/H50 (500 szt./paleta)\n` +
        `• Eko-Bord 78 Heavy (78 mm): gruba kostka 8–10 cm, zastępuje ciężkie krawężniki betonowe (350 szt./paleta)\n\n` +
        `Zalecamy mocowanie 3–5 kotwami z tworzywa (18 cm lub 24 cm) na każdy metr bieżący.`,
      actions: ['catalog_obrzeza', 'catalog_akcesoria'],
    };
  }

  // 7. Accessories (anchors, markers, geotextile)
  if (/(kotw|szpilk|znacznik|geowloknin|akcesori|anchor|pin|marker|geotextil|accessor|erdnag|vlies|markier|zubehor|clavo|piqueta|marcador|accesori)/.test(q)) {
    if (lang === 'en') {
      return {
        text:
          `Oplast installation accessories complete every system:\n` +
          `• Eco-Anchors 18 cm (pack of 50): barbed plastic pins for standard soils (3–5 pcs/m of edging)\n` +
          `• Eco-Anchors 24 cm Long (pack of 50): extra grip for sandy soils & slopes\n` +
          `• Parking Bay Markers (pack of 10, white/yellow): snap directly into H40/H50 cells to mark parking lines\n` +
          `• Geotextile 150g/m² (1×50 m = 50 m² roll): separates aggregate from native soil and stops weeds.`,
        actions: ['catalog_akcesoria', 'calc'],
      };
    }
    if (lang === 'de') {
      return {
        text:
          `Passendes Oplast Montagezubehör für ein dauerhaftes Ergebnis:\n` +
          `• Erdnägel 18 cm (50 Stk.): Kunststoffnägel mit Widerhaken für normale Böden (3–5 Stk./m)\n` +
          `• Erdnägel 24 cm Lang (50 Stk.): Extra Halt in Sandböden und an Böschungen\n` +
          `• Parkplatz-Markierer (10 Stk., Weiß/Gelb): Zum Eindrücken in H40/H50 Waben\n` +
          `• Geovlies 150g/m² (Rolle 1×50 m = 50 m²): Trenn- und Filtervlies gegen Spurrillen und Unkraut.`,
        actions: ['catalog_akcesoria', 'calc'],
      };
    }
    if (lang === 'es') {
      return {
        text:
          `Accesorios Oplast para una instalación profesional:\n` +
          `• Clavos de Anclaje 18 cm (pack 50 uds.): piquetas dentadas para suelos estándar (3–5 uds./m)\n` +
          `• Clavos Largos 24 cm (pack 50 uds.): sujeción extra en suelos arenosos y taludes\n` +
          `• Marcadores de Parking (pack 10 uds., blanco/amarillo): se encajan en las celdas H40/H50\n` +
          `• Geotextil 150 g/m² (rollo 1×50 m = 50 m²): separa la grava del terreno y frena las malas hierbas.`,
        actions: ['catalog_akcesoria', 'calc'],
      };
    }
    return {
      text:
        `Akcesoria montażowe Oplast dopełniające każdą nawierzchnię:\n` +
        `• Kotwy 18 cm (paczka 50 szt.): ząbkowane szpilki do obrzeży w standardowym gruncie (3–5 szt./mb)\n` +
        `• Kotwy 24 cm Długie (paczka 50 szt.): na skarpy, nasypy i luźny piasek\n` +
        `• Znaczniki parkingowe (kpl. 10 szt., białe lub żółte): wciskane w komórki H40/H50 do wyznaczania linii\n` +
        `• Geowłóknina 150g/m² (rolka 1×50 m = 50 m²): oddziela tłuczeń od ziemi i zapobiega koleinom.`,
      actions: ['catalog_akcesoria', 'calc'],
    };
  }

  // 8. Installation / Sub-base / Gravel / Grass
  if (/(montaz|podbudow|uklad|warstw|grys|kruszyw|traw|dylatacj|jak uloz|install|sub-base|subbase|gravel|grass|layer|verleg|unterbau|schotter|splitt|rasen|instalac|montaje|grava|cesped|capa)/.test(q)) {
    if (lang === 'en') {
      return {
        text:
          `Key rules for installing Oplast grids (for full load capacity):\n` +
          `1. Excavate 25–35 cm (cars) or 40–50 cm (trucks) with a 1–2% drainage slope.\n` +
          `2. Compact crushed stone sub-base (0–31.5 mm) with a vibrating plate.\n` +
          `3. Lay 150g/m² geotextile (10–15 cm overlap) + 3–4 cm bedding grit (2–5 mm).\n` +
          `4. Snap grids via Quick-Lock, leaving a 2–3 cm expansion gap near walls/kerbs.\n` +
          `5. Fill cells with washed gravel (8–16 mm) OR topsoil + grass seed (never use stones >20 mm).`,
        actions: ['install_guide', 'calc'],
      };
    }
    if (lang === 'de') {
      return {
        text:
          `Die wichtigsten Verlegeregeln für maximale Tragfähigkeit:\n` +
          `1. Erdaushub 25–35 cm (PKW) bzw. 40–50 cm (LKW) mit 1–2% Gefälle.\n` +
          `2. Schottertragschicht (0–31,5 mm) lagenweise mit Rüttelplatte verdichten.\n` +
          `3. Geovlies 150g/m² (10–15 cm Überlappung) + 3–4 cm Splittbettung (2–5 mm).\n` +
          `4. Gitter per Quick-Lock verbinden, 2–3 cm Dehnungsfuge zu Mauern lassen.\n` +
          `5. Waben mit gewaschenem Splitt (8–16 mm) ODER Rasenerde + Saatgut verfüllen.`,
        actions: ['install_guide', 'calc'],
      };
    }
    if (lang === 'es') {
      return {
        text:
          `Claves para instalar correctamente las celosías Oplast:\n` +
          `1. Excavar 25–35 cm (coches) o 40–50 cm (camiones) con pendiente del 1–2%.\n` +
          `2. Compactar subbase de zahorra (0–31,5 mm) con bandeja vibrante.\n` +
          `3. Extender geotextil 150 g/m² (solape 10–15 cm) + cama de gravilla 2–5 mm (3–4 cm).\n` +
          `4. Unir módulos Quick-Lock dejando 2–3 cm de junta de dilatación junto a muros.\n` +
          `5. Rellenar con grava lavada (8–16 mm) O tierra vegetal + césped (evitar piedras >20 mm).`,
        actions: ['install_guide', 'calc'],
      };
    }
    return {
      text:
        `Kluczowe zasady montażu kratek Oplast (dla pełnej nośności):\n` +
        `1. Korytowanie: 25–35 cm (auta osobowe) lub 40–50 cm (TIR), spadek 1–2%.\n` +
        `2. Podbudowa nośna z tłucznia (0–31,5 mm) zagęszczona mechanicznie.\n` +
        `3. Geowłóknina 150g/m² (zakładki 10–15 cm) + podsypka 3–4 cm (grys 2–5 mm).\n` +
        `4. Układanie kratek na zaczepy Quick-Lock + 2–3 cm dylatacji przy murach i krawężnikach.\n` +
        `5. Zasypanie grysem płukanym 8–16 mm (nie większym niż 20 mm) LUB ziemią z nasionami traw.`,
      actions: ['install_guide', 'calc'],
    };
  }

  // 9. Prices / Where to buy / B2B / Wholesale / FTL / Delivery
  if (/(cen|koszt|kupi|gdzie|hurt|detal|b2b|ftl|rabat|palet|dostaw|wysylk|price|cost|buy|where|wholesale|retail|deliver|ship|preis|kaufen|wo|groshandel|liefer|precio|donde|comprar|mayorista|envio|palet)/.test(q)) {
    if (lang === 'en') {
      return {
        text: isLoggedIn
          ? `How purchasing & pricing work at Oplast Garden:\n\n` +
            `• Retail (small & medium quantities): Sold via authorized local depots & garden centers — zero imposed retail margins and instant pickup.\n` +
            `• B2B Wholesale (factory Winduga): Net pallet prices — H30 from 1,650 PLN/pallet, H40 from 1,680 PLN/pallet, H50 from 1,775 PLN/pallet, with tiered discounts up to -24%/-25% for FTL 24t trucks (24–48h dispatch).`
          : `How purchasing & pricing work at Oplast Garden:\n\n` +
            `• Retail (small & medium quantities): Sold via authorized local depots & garden centers — Oplast does not impose retail margins, and you save on pallet freight.\n` +
            `• B2B Wholesale & Projects: Factory net prices are visible only to logged-in partners and sales reps. Log in to the Partner Zone or request a custom B2B / FTL 24t quote below.`,
        actions: ['partners', 'b2b_quote'],
      };
    }
    if (lang === 'de') {
      return {
        text: isLoggedIn
          ? `Einkauf & Preise bei Oplast Garden:\n\n` +
            `• Privatkunden (Kleinmengen): Über autorisierte Baustoffhändler & Gartencenter vor Ort — sofortige Mitnahme ohne Palettenfracht.\n` +
            `• B2B Großhandel (ab Werk Winduga): Netto-Palettenpreise (H30 ab 1.650 PLN, H40 ab 1.680 PLN, H50 ab 1.775 PLN) mit Staffelrabatten bis -24%/-25% bei 24t LKW-Ladungen (Versand 24–48h).`
          : `Einkauf & Preise bei Oplast Garden:\n\n` +
            `• Privatkunden (Kleinmengen): Über autorisierte Baustoffhändler & Gartencenter vor Ort — keine Preisbindung durch das Werk.\n` +
            `• B2B Großhandel & Objekte: Werkspreise sind nur für angemeldete Partner und Vertriebsmitarbeiter sichtbar. Melden Sie sich an oder fordern Sie direkt ein individuelles B2B- / FTL-Angebot an.`,
        actions: ['partners', 'b2b_quote'],
      };
    }
    if (lang === 'es') {
      return {
        text: isLoggedIn
          ? `Cómo comprar y precios en Oplast Garden:\n\n` +
            `• Particulares (cantidades pequeñas/medianas): En distribuidores locales autorizados con recogida inmediata.\n` +
            `• Mayorista B2B (planta Winduga): Precios netos por palet (H30 desde 1.650 PLN, H40 desde 1.680 PLN, H50 desde 1.775 PLN) con descuentos hasta -24%/-25% en camión completo FTL 24 t (envío 24–48 h).`
          : `Cómo comprar y precios en Oplast Garden:\n\n` +
            `• Particulares (cantidades pequeñas/medianas): En nuestra red de distribuidores locales, sin márgenes impuestos por fábrica.\n` +
            `• Mayorista B2B y Obras: Las tarifas netas de fábrica solo son visibles tras iniciar sesión. Accede al Portal de Socios o solicita tu presupuesto B2B / FTL abajo.`,
        actions: ['partners', 'b2b_quote'],
      };
    }
    return {
      text: isLoggedIn
        ? `Zasady zakupu i ceny w Oplast Garden:\n\n` +
          `• Zakup detaliczny (sztuki / m²): Realizowany przez sieć lokalnych składów i centrów ogrodniczych — bez kosztu przesyłki paletowej.\n` +
          `• Hurt B2B (prosto z fabryki w Windudze): Ceny hurtowe netto — paleta H30 od 1 650 zł, H40 od 1 680 zł, H50 od 1 775 zł netto. Rabaty ilościowe do -24%/-25% przy dostawach FTL 24t (wysyłka 24–48h).`
        : `Zasady zakupu i ceny w Oplast Garden:\n\n` +
          `• Zakup detaliczny (sztuki / m²): Realizowany przez sieć lokalnych składów i centrów ogrodniczych — nie narzucamy partnerom marż, a towar odbierasz od ręki.\n` +
          `• Hurt B2B i Inwestycje: Cennik fabryczny netto jest widoczny wyłącznie po zalogowaniu dla partnerów i handlowców. Możesz się zalogować (w stopce strony) lub od razu poprosić o indywidualną wycenę B2B / FTL 24t.`,
      actions: ['partners', 'b2b_quote'],
    };
  }

  // 10. Certificates / Material / Frost / Eco
  if (/(atest|certyfikat|itb|pzh|kdwu|mroz|zima|uv|recykl|ekolog|trwalosc|material|certif|frost|recycl|durab|zertifikat|winter|recycel|certificado|hielo|reciclad)/.test(q)) {
    if (lang === 'en') {
      return {
        text:
          `Quality & certifications of Oplast Garden products:\n` +
          `• Material: 100% certified recycled PP/PE polymer (circular economy)\n` +
          `• Weather resistance: frost-proof down to -40°C, UV & road salt resistant\n` +
          `• Ecology: 88% biologically active permeable surface for rainwater retention\n` +
          `• Certificates: National Declaration of Performance (KDWU), ITB crush tests & PZH hygiene certificate | 25+ years durability.`,
        actions: ['b2b_quote', 'catalog_kratki'],
      };
    }
    if (lang === 'de') {
      return {
        text:
          `Qualität & Zertifikate von Oplast Garden:\n` +
          `• Material: 100% zertifiziertes PP/PE-Regranulat (Kreislaufwirtschaft)\n` +
          `• Beständigkeit: frostsicher bis -40°C, UV- und streusalzbeständig\n` +
          `• Ökologie: 88% biologisch aktive Versickerungsfläche\n` +
          `• Zertifikate: Leistungserklärung (KDWU), ITB-Belastungstests & PZH-Zertifikat | 25+ Jahre Lebensdauer.`,
        actions: ['b2b_quote', 'catalog_kratki'],
      };
    }
    if (lang === 'es') {
      return {
        text:
          `Calidad y certificaciones Oplast Garden:\n` +
          `• Material: 100% polímero PP/PE reciclado certificado (economía circular)\n` +
          `• Resistencia climática: soporta heladas hasta -40 °C, rayos UV y sal de carretera\n` +
          `• Ecología: 88% de superficie permeable para drenaje natural del agua de lluvia\n` +
          `• Certificados: Declaración KDWU, ensayos ITB y certificado PZH | Más de 25 años de durabilidad.`,
        actions: ['b2b_quote', 'catalog_kratki'],
      };
    }
    return {
      text:
        `Jakość i certyfikaty produktów Oplast Garden:\n` +
        `• Surowiec: 100% certyfikowany regranulat PP/PE z polskiego recyklingu (GOZ)\n` +
        `• Odporność: mróz do -40°C, promieniowanie UV oraz sól drogowa\n` +
        `• Ekologia: aż 88% powierzchni biologicznie czynnej (naturalna retencja deszczówki)\n` +
        `• Dokumenty: Krajowa Deklaracja Właściwości Użytkowych (KDWU), badania ITB i atest PZH | Trwałość ponad 25 lat.`,
      actions: ['b2b_quote', 'catalog_kratki'],
    };
  }

  // 11. Contact / Factory / Phone
  if (/(kontakt|telefon|mail|adres|winduga|bobrowniki|fabryk|godzin|contact|phone|address|factory|hours|anruf|adresse|fabrik|contacto|telefono|direccion|fabrica)/.test(q)) {
    if (lang === 'en') {
      return {
        text:
          `Oplast Garden Factory & Sales Office:\n` +
          `• Address: Oplast-Recykling Sp. z o.o., Winduga 6, 87-617 Bobrowniki, Poland\n` +
          `• Sales & B2B Hotline: +48 537 200 630\n` +
          `• Office: +48 54 237 12 98 | Email: biuro@oplast-garden.pl\n` +
          `• Opening hours: Mon – Fri, 07:00 – 16:00 CET (full 13.6m HGV loading yard).`,
        actions: ['call_hotline', 'b2b_quote', 'partners'],
      };
    }
    if (lang === 'de') {
      return {
        text:
          `Oplast Garden Werk & Vertrieb:\n` +
          `• Adresse: Oplast-Recykling Sp. z o.o., Winduga 6, 87-617 Bobrowniki, Polen\n` +
          `• Vertriebs-Hotline: +48 537 200 630\n` +
          `• Büro: +48 54 237 12 98 | E-Mail: biuro@oplast-garden.pl\n` +
          `• Öffnungszeiten: Mo – Fr, 07:00 – 16:00 Uhr (LKW-Ladestation für 13,6m Sattelzüge).`,
        actions: ['call_hotline', 'b2b_quote', 'partners'],
      };
    }
    if (lang === 'es') {
      return {
        text:
          `Planta de Producción y Ventas Oplast Garden:\n` +
          `• Dirección: Oplast-Recykling Sp. z o.o., Winduga 6, 87-617 Bobrowniki, Polonia\n` +
          `• Teléfono Comercial B2B: +48 537 200 630\n` +
          `• Oficina: +48 54 237 12 98 | Email: biuro@oplast-garden.pl\n` +
          `• Horario: Lun – Vie, 07:00 – 16:00 CET (explanada de carga para camiones 13,6 m).`,
        actions: ['call_hotline', 'b2b_quote', 'partners'],
      };
    }
    return {
      text:
        `Kontakt z producentem Oplast Garden:\n` +
        `• Adres zakładu: Oplast-Recykling Sp. z o.o., Winduga 6, 87-617 Bobrowniki\n` +
        `• Infolinia handlowa B2B: +48 537 200 630\n` +
        `• Biuro Obsługi: +48 54 237 12 98 | E-mail: biuro@oplast-garden.pl\n` +
        `• Godziny pracy: Pon – Pt 07:00 – 16:00 (utwardzony plac załadunkowy dla TIR 13,6 m).`,
      actions: ['call_hotline', 'b2b_quote', 'partners'],
    };
  }

  // Fallback general helpful response
  if (lang === 'en') {
    return {
      text:
        `I can quickly answer questions about:\n` +
        `• Grid selection (H30 garden, H40 cars, H50 Heavy trucks)\n` +
        `• Instant area calculation (just type e.g. "65 m2 for cars")\n` +
        `• Eko-Bord edgings (45/58/78 mm), anchors, markers & geotextile\n` +
        `• Sub-base installation, certificates, local partners & B2B pallet prices.\n\n` +
        `Try typing a specific question or click one of the shortcuts below!`,
      actions: ['catalog_kratki', 'calc', 'partners', 'b2b_quote'],
    };
  }
  if (lang === 'de') {
    return {
      text:
        `Ich beantworte Ihnen sofort Fragen zu:\n` +
        `• Gitterauswahl (H30 Garten, H40 PKW, H50 Heavy LKW)\n` +
        `• Sofort-Bedarfsrechnung (z. B. „65 m2 für Einfahrt“ eingeben)\n` +
        `• Eko-Bord Rasenkanten (45/58/78 mm), Erdnägel, Markierer & Vlies\n` +
        `• Unterbau, Zertifikate, Händler vor Ort & B2B-Palettenpreise.\n\n` +
        `Stellen Sie einfach eine konkrete Frage oder nutzen Sie die Direkt-Buttons!`,
      actions: ['catalog_kratki', 'calc', 'partners', 'b2b_quote'],
    };
  }
  if (lang === 'es') {
    return {
      text:
        `Puedo responder al instante sobre:\n` +
        `• Elección de celosías (H30 jardín, H40 coches, H50 Heavy camiones)\n` +
        `• Cálculo inmediato por superficie (escribe p. ej. "65 m2 coches")\n` +
        `• Bordillos Eko-Bord (45/58/78 mm), clavos, marcadores y geotextil\n` +
        `• Subbase, certificados, distribuidores locales y precios B2B.\n\n` +
        `¡Escribe tu consulta o usa los accesos directos!`,
      actions: ['catalog_kratki', 'calc', 'partners', 'b2b_quote'],
    };
  }
  return {
    text:
      `Mogę od razu pomóc Ci w następujących tematach:\n` +
      `• Dobór kratki (H30 ogród, H40 podjazd/auto, H50 Heavy TIR/droga pożarowa)\n` +
      `• Szybkie przeliczenie metrażu (wpisz np. „65 m2 pod auto”)\n` +
      `• Obrzeża Eko-Bord (45/58/78 mm), kotwy, znaczniki i geowłóknina\n` +
      `• Podbudowa i montaż, certyfikaty, punkty sprzedaży oraz ceny hurtowe B2B.\n\n` +
      `Wpisz swoje pytanie lub wybierz jeden ze skrótów poniżej!`,
    actions: ['catalog_kratki', 'calc', 'partners', 'b2b_quote'],
  };
}

export const ProductChatWidget: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    partnerUser,
    setCatalogCategory,
    setIsCalculatorOpen,
    setIsInquiryOpen,
    setIsB2BMode,
    isChatOpen,
    setIsChatOpen,
  } = useShop();
  const { language, t } = useLanguage();

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'bot',
      text: t.chat.welcomeMessage,
      timestamp: getTimeString(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync initial welcome message if user switches language while chat only has welcome
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [{ ...prev[0], text: t.chat.welcomeMessage }];
      }
      return prev;
    });
  }, [language, t.chat.welcomeMessage]);

  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 180);
    }
  }, [isChatOpen, messages]);

  // Hide chat in Admin CRM view so it doesn't clutter back-office screens
  if (currentView === 'admin') {
    return null;
  }

  const sendMessage = (textToSend?: string) => {
    const clean = (textToSend ?? inputValue).trim();
    if (!clean) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: clean,
      timestamp: getTimeString(),
    };

    const reply = buildReply(clean, language, Boolean(partnerUser));
    const botMsg: ChatMessage = {
      id: `bot-${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      actions: reply.actions,
      timestamp: getTimeString(),
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!textToSend) setInputValue('');
  };

  const handleReset = () => {
    setMessages([
      {
        id: 'welcome',
        sender: 'bot',
        text: t.chat.welcomeMessage,
        timestamp: getTimeString(),
      },
    ]);
  };

  const goToCatalogCategory = (category: ProductCategory | 'all') => {
    setCatalogCategory(category);
    setIsChatOpen(false);
    if (currentView !== 'home') {
      setCurrentView('home');
      setTimeout(() => {
        document.getElementById('produkty')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.getElementById('produkty')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const executeAction = (action: ChatActionType) => {
    switch (action) {
      case 'calc':
        setIsChatOpen(false);
        setIsCalculatorOpen(true);
        break;
      case 'catalog_kratki':
        goToCatalogCategory('kratki');
        break;
      case 'catalog_obrzeza':
        goToCatalogCategory('obrzeza');
        break;
      case 'catalog_akcesoria':
        goToCatalogCategory('akcesoria');
        break;
      case 'partners':
        setIsChatOpen(false);
        setCurrentView('partners');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'b2b_quote':
        setIsChatOpen(false);
        setIsB2BMode(true);
        setIsInquiryOpen(true);
        break;
      case 'install_guide':
        setIsChatOpen(false);
        if (currentView !== 'home') {
          setCurrentView('home');
          setTimeout(() => {
            document.getElementById('montaz')?.scrollIntoView({ behavior: 'smooth' });
          }, 150);
        } else {
          document.getElementById('montaz')?.scrollIntoView({ behavior: 'smooth' });
        }
        break;
      case 'call_hotline':
        window.location.href = 'tel:+48537200630';
        break;
    }
  };

  const getActionMeta = (action: ChatActionType): { label: string; icon: React.ReactNode } => {
    switch (action) {
      case 'calc':
        return { label: t.chat.actionCalc, icon: <Calculator className="w-3.5 h-3.5" /> };
      case 'catalog_kratki':
        return { label: t.chat.actionCatalogGrids, icon: <Layers className="w-3.5 h-3.5" /> };
      case 'catalog_obrzeza':
        return { label: t.chat.actionCatalogBorders, icon: <Layers className="w-3.5 h-3.5" /> };
      case 'catalog_akcesoria':
        return { label: t.chat.actionCatalogAccessories, icon: <Layers className="w-3.5 h-3.5" /> };
      case 'partners':
        return { label: t.chat.actionPartners, icon: <MapPin className="w-3.5 h-3.5" /> };
      case 'b2b_quote':
        return { label: t.chat.actionB2BQuote, icon: <Building2 className="w-3.5 h-3.5" /> };
      case 'install_guide':
        return { label: t.chat.actionInstallGuide, icon: <Hammer className="w-3.5 h-3.5" /> };
      case 'call_hotline':
        return { label: t.chat.actionCallHotline, icon: <Phone className="w-3.5 h-3.5" /> };
    }
  };

  const quickQuestions = [
    t.chat.quickQ1,
    t.chat.quickQ2,
    t.chat.quickQ3,
    t.chat.quickQ4,
    t.chat.quickQ5,
    t.chat.quickQ6,
  ];

  return (
    <>
      {/* Floating Chat Trigger Button */}
      {!isChatOpen && (
        <button
          type="button"
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-5 right-4 sm:right-6 z-40 flex items-center gap-2.5 pl-3.5 pr-4 py-3 rounded-full bg-gradient-to-r from-emerald-600 to-green-700 hover:from-emerald-700 hover:to-green-800 text-white shadow-xl shadow-emerald-900/25 hover:scale-105 transition-all cursor-pointer group border border-emerald-400/40"
          aria-label={t.chat.buttonLabel}
        >
          <span className="relative flex items-center justify-center">
            <MessageSquareText className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-lime-300 ring-2 ring-emerald-700 animate-pulse" />
          </span>
          <span className="text-xs sm:text-sm font-bold tracking-tight whitespace-nowrap">
            {t.chat.buttonLabel}
          </span>
        </button>
      )}

      {/* Chat Panel */}
      {isChatOpen && (
        <section
          className="fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-5 sm:right-6 sm:w-[410px] h-[560px] max-h-[82vh] z-50 bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200"
          role="dialog"
          aria-label={t.chat.title}
        >
          {/* Chat Header */}
          <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-emerald-900 text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-emerald-300" />
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-sm font-heading leading-tight truncate text-white">
                  {t.chat.title}
                </h3>
                <p className="text-[11px] text-emerald-300 font-medium flex items-center gap-1.5 mt-0.5 truncate">
                  <span className="w-1.5 h-1.5 rounded-full bg-lime-400 shrink-0" />
                  <span className="truncate">{t.chat.onlineBadge}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title={t.chat.resetAria}
                aria-label={t.chat.resetAria}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title={t.chat.closeAria}
                aria-label={t.chat.closeAria}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/70">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${
                  msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    msg.sender === 'user'
                      ? 'bg-slate-800 text-white'
                      : 'bg-emerald-600 text-white shadow-xs'
                  }`}
                >
                  {msg.sender === 'user' ? (
                    <User className="w-3.5 h-3.5" />
                  ) : (
                    <Bot className="w-4 h-4" />
                  )}
                </div>

                <div
                  className={`max-w-[82%] space-y-2 ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`px-3.5 py-2.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed whitespace-pre-line shadow-xs ${
                      msg.sender === 'user'
                        ? 'bg-emerald-700 text-white rounded-tr-sm font-medium'
                        : 'bg-white text-slate-800 border border-slate-200/90 rounded-tl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Action Buttons attached to Bot Message */}
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {msg.actions.map((action) => {
                        const meta = getActionMeta(action);
                        return (
                          <button
                            key={action}
                            type="button"
                            onClick={() => executeAction(action)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-900 hover:text-white border border-emerald-200 hover:border-emerald-600 text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            {meta.icon}
                            <span>{meta.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <span
                    className={`block text-[10px] text-slate-400 px-1 ${
                      msg.sender === 'user' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {/* Quick Suggestion Chips (Shown at start so users don't even have to type) */}
            {messages.length <= 2 && (
              <div className="pt-1 space-y-2">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                  {t.chat.quickTopicsLabel}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {quickQuestions.map((qText) => (
                    <button
                      key={qText}
                      type="button"
                      onClick={() => sendMessage(qText)}
                      className="text-left px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-[11px] font-semibold text-slate-700 hover:text-emerald-900 transition-all cursor-pointer shadow-2xs"
                    >
                      {qText}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white border-t border-slate-200 space-y-1.5 shrink-0"
          >
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={t.chat.placeholder}
                className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden text-xs sm:text-sm text-slate-900 placeholder-slate-400 transition-all"
              />
              <button
                type="submit"
                disabled={!inputValue.trim()}
                className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white transition-colors cursor-pointer shrink-0 shadow-xs"
                aria-label={t.chat.sendAria}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[10px] text-slate-400 px-1 leading-snug">
              {t.chat.footerHint}
            </p>
          </form>
        </section>
      )}
    </>
  );
};
