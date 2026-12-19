export interface VinDecodeResult {
  valid: boolean;
  vin: string;
  error?: string;
  make?: string;
  model?: string;
  year?: number;
  country?: string;
  engine?: string;
}

const YEAR_MAP: Record<string, number> = {
  A: 2010, B: 2011, C: 2012, D: 2013, E: 2014, F: 2015, G: 2016, H: 2017,
  J: 2018, K: 2019, L: 2020, M: 2021, N: 2022, P: 2023, R: 2024, S: 2025,
  T: 2026, V: 1997, W: 1998, X: 1999, Y: 2000,
  '1': 2001, '2': 2002, '3': 2003, '4': 2004, '5': 2005, '6': 2006, '7': 2007, '8': 2008, '9': 2009,
};

const WMI_MAP: Record<string, { make: string; country: string }> = {
  XTA: { make: 'LADA (ВАЗ)', country: 'Россия' },
  X7G: { make: 'LADA (ВАЗ)', country: 'Россия' },
  X96: { make: 'ГАЗ', country: 'Россия' },
  XTT: { make: 'УАЗ', country: 'Россия' },
  Z94: { make: 'Hyundai / Kia', country: 'Россия' },
  XW8: { make: 'Volkswagen / Skoda', country: 'Россия' },
  X9F: { make: 'Ford', country: 'Россия' },
  X7L: { make: 'Renault', country: 'Россия' },
  XUF: { make: 'Chevrolet / Opel', country: 'Россия' },
  XU1: { make: 'Chevrolet / УАЗ', country: 'Россия' },
  Z8N: { make: 'Nissan', country: 'Россия' },
  Z8T: { make: 'Mitsubishi / Peugeot / Citroen', country: 'Россия' },
  XWB: { make: 'Daewoo / Ravon', country: 'Узбекистан' },
  KL1: { make: 'Chevrolet / Daewoo', country: 'Южная Корея' },
  KMH: { make: 'Hyundai', country: 'Южная Корея' },
  KNA: { make: 'Kia', country: 'Южная Корея' },
  KNE: { make: 'Kia', country: 'Южная Корея' },
  LVV: { make: 'Chery', country: 'Китай' },
  LNN: { make: 'Chery', country: 'Китай' },
  L6T: { make: 'Geely', country: 'Китай' },
  Y3W: { make: 'Geely', country: 'Беларусь' },
  LGW: { make: 'Haval / Great Wall', country: 'Китай' },
  XZG: { make: 'Haval', country: 'Россия' },
  LFV: { make: 'FAW / Volkswagen', country: 'Китай' },
  JTD: { make: 'Toyota', country: 'Япония' },
  JTE: { make: 'Toyota', country: 'Япония' },
  JT1: { make: 'Toyota', country: 'Япония' },
  SB1: { make: 'Toyota', country: 'Великобритания' },
  NMT: { make: 'Toyota', country: 'Турция' },
  JN1: { make: 'Nissan', country: 'Япония' },
  JMZ: { make: 'Mazda', country: 'Япония' },
  JMB: { make: 'Mitsubishi', country: 'Япония' },
  WVW: { make: 'Volkswagen', country: 'Германия' },
  TMB: { make: 'Skoda', country: 'Чехия' },
  W0L: { make: 'Opel', country: 'Германия' },
  VF1: { make: 'Renault', country: 'Франция' },
  WF0: { make: 'Ford', country: 'Германия' },
  WBA: { make: 'BMW', country: 'Германия' },
  WDB: { make: 'Mercedes-Benz', country: 'Германия' },
  WDD: { make: 'Mercedes-Benz', country: 'Германия' },
  WAU: { make: 'Audi', country: 'Германия' },
};

function guessLocalModel(vin: string): string | undefined {
  if (vin.startsWith('XTA2190') || vin.startsWith('XTA2191') || vin.startsWith('XTAGAB')) return 'Granta';
  if (vin.startsWith('XTAGFL') || vin.startsWith('XTAGFK')) return 'Vesta';
  if (vin.startsWith('XTA2170') || vin.startsWith('XTA2171') || vin.startsWith('XTA2172')) return 'Priora';
  if (vin.startsWith('XTA1118') || vin.startsWith('XTA1117') || vin.startsWith('XTA1119') || vin.startsWith('XTA2192')) return 'Kalina';
  if (vin.startsWith('XTA2114') || vin.startsWith('XTA2113') || vin.startsWith('XTA2115')) return '2114';
  if (vin.startsWith('XTA2110') || vin.startsWith('XTA2111') || vin.startsWith('XTA2112')) return '2110';
  if (vin.startsWith('XTA2107') || vin.startsWith('XTA2105') || vin.startsWith('XTA2104')) return '2107';
  if (vin.startsWith('XTA2121') || vin.startsWith('XTA2131')) return 'Niva';
  if (vin.startsWith('XTAFS')) return 'Largus';
  if (vin.startsWith('Z94CB') || vin.startsWith('Z94CT') || vin.startsWith('Z94K2')) return 'Solaris';
  if (vin.startsWith('Z94CC') || vin.startsWith('Z94G2')) return 'Rio';
  return undefined;
}

export function validateVin(raw: string): { valid: boolean; vin: string; error?: string } {
  const vin = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (vin.length !== 17) {
    return { valid: false, vin, error: 'VIN должен содержать 17 символов (сейчас: ' + vin.length + ').' };
  }
  if (/[IOQ]/.test(vin)) {
    return { valid: false, vin, error: 'В VIN запрещены буквы I, O, Q (проверьте 1 и 0).' };
  }
  return { valid: true, vin };
}

export async function decodeVinAsync(raw: string): Promise<VinDecodeResult> {
  const check = validateVin(raw);
  if (!check.valid) return { valid: false, vin: check.vin, error: check.error };
  const vin = check.vin;
  const wmi = vin.slice(0, 3);
  const wmiInfo = WMI_MAP[wmi];
  const year = YEAR_MAP[vin[9]];
  const localModel = guessLocalModel(vin);

  let make = wmiInfo?.make;
  let model = localModel;
  const country = wmiInfo?.country;
  let engine: string | undefined;

  if (!localModel) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 3500);
      const res = await fetch('https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValuesExtended/' + vin + '?format=json', { signal: ctrl.signal });
      clearTimeout(t);
      if (res.ok) {
        const json = await res.json();
        const r = json?.Results?.[0];
        if (r) {
          if (r.Make && r.Make !== 'Not Applicable') make = r.Make;
          if (r.Model && r.Model !== 'Not Applicable') model = r.Model;
          if (r.DisplacementL && Number(r.DisplacementL) > 0) engine = Number(r.DisplacementL).toFixed(1) + 'L';
        }
      }
    } catch {}
  }

  return { valid: true, vin, make: make || 'WMI: ' + wmi, model, year, country, engine };
}
