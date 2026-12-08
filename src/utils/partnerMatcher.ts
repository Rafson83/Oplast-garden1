import { Partner } from '../types/partners';

const normalizeText = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .trim();

// Approximate postal code prefixes for common Polish towns to improve city-only nearest matching
const POLISH_CITY_POSTAL_HINTS: Record<string, string> = {
  wloclawek: '87-800',
  bobrowniki: '87-617',
  lipno: '87-600',
  ciechocinek: '87-720',
  aleksandrow: '87-700',
  torun: '87-100',
  inowroclaw: '88-100',
  bydgoszcz: '85-766',
  grudziadz: '86-300',
  warszawa: '03-044',
  janki: '05-090',
  pruszkow: '05-800',
  piaseczno: '05-500',
  legionowo: '05-120',
  plock: '09-410',
  radom: '26-600',
  poznan: '60-688',
  kalisz: '62-800',
  konin: '62-500',
  leszno: '64-100',
  gdansk: '80-125',
  gdynia: '81-061',
  sopot: '81-701',
  wroclaw: '52-226',
  legnica: '59-220',
  opole: '45-001',
  katowice: '40-203',
  gliwice: '44-100',
  sosnowiec: '41-200',
  czestochowa: '42-200',
  krakow: '31-358',
  tarnow: '33-100',
  lodz: '92-111',
  zgierz: '95-100',
  lublin: '20-234',
  rzeszow: '35-326',
  szczecin: '70-784',
  koszalin: '75-001',
  olsztyn: '10-001',
  bialystok: '15-001',
  kielce: '25-001',
};

const parsePostalNum = (code?: string): number | null => {
  if (!code) return null;
  const digits = code.replace(/\D/g, '');
  if (digits.length < 2) return null;
  const padded = digits.padEnd(5, '0').slice(0, 5);
  const num = parseInt(padded, 10);
  return Number.isNaN(num) ? null : num;
};

export interface NearestPartnerMatch {
  partner: Partner;
  matchReason: string;
}

/**
 * Finds the nearest active partner based on customer city and/or Polish postal code.
 */
export function findNearestPartner(
  partners: Partner[],
  city?: string,
  postalCode?: string
): NearestPartnerMatch | null {
  const activePartners = partners.filter((p) => (p.status || 'active') === 'active');
  if (activePartners.length === 0) return null;

  const normCity = normalizeText(city || '');
  const normPostal = (postalCode || '').trim();

  // 1. Direct city match
  if (normCity.length >= 2) {
    const cityMatch = activePartners.find((p) => {
      const pCity = normalizeText(p.address.city);
      return pCity.includes(normCity) || normCity.includes(pCity.split(' ')[0]);
    });
    if (cityMatch) {
      return {
        partner: cityMatch,
        matchReason: `Dopasowanie bezpośrednie dla miejscowości: ${city?.trim() || cityMatch.address.city}`,
      };
    }
  }

  // 2. Resolve numeric postal code (either user's postal code or inferred from Polish city hint)
  let targetPostalNum = parsePostalNum(normPostal);
  if (targetPostalNum === null && normCity) {
    for (const [cityKey, hintCode] of Object.entries(POLISH_CITY_POSTAL_HINTS)) {
      if (normCity.includes(cityKey)) {
        targetPostalNum = parsePostalNum(hintCode);
        break;
      }
    }
  }

  if (targetPostalNum !== null) {
    let bestPartner = activePartners[0];
    let bestDiff = Infinity;

    for (const p of activePartners) {
      const pNum = parsePostalNum(p.address.postalCode);
      if (pNum !== null) {
        const diff = Math.abs(targetPostalNum - pNum);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestPartner = p;
        }
      }
    }

    const locationLabel = [normPostal, city?.trim()].filter(Boolean).join(' ') || bestPartner.address.city;
    return {
      partner: bestPartner,
      matchReason: `Najbliższy autoryzowany partner dla lokalizacji: ${locationLabel} (punkt ${bestPartner.address.postalCode} ${bestPartner.address.city})`,
    };
  }

  // 3. Voivodeship match
  if (normCity) {
    const voivMatch = activePartners.find((p) =>
      normCity.includes(normalizeText(p.address.voivodeship))
    );
    if (voivMatch) {
      return {
        partner: voivMatch,
        matchReason: `Najbliższy partner w województwie: ${voivMatch.address.voivodeship}`,
      };
    }
  }

  // 4. Fallback to featured local regional partner
  const fallback = activePartners.find((p) => p.featured) || activePartners[0];
  return {
    partner: fallback,
    matchReason: `Przydzielono do regionalnego partnera Oplast (${fallback.address.city})`,
  };
}

/**
 * Resizes an uploaded avatar image into a compact square dataURL safe for localStorage.
 */
export function resizeAvatarFileToDataUrl(file: File, maxSize = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Nie udało się odczytać pliku obrazu.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Nieprawidłowy format obrazu.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }

        // Center-crop square
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, maxSize, maxSize);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
