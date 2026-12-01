const ISO: Record<string, string> = {
  france: 'FR',
  germany: 'DE',
  deutschland: 'DE',
  allemagne: 'DE',
  turkey: 'TR',
  türkiye: 'TR',
  turkiye: 'TR',
  turquie: 'TR',
  morocco: 'MA',
  maroc: 'MA',
  tunisia: 'TN',
  tunisie: 'TN',
  algeria: 'DZ',
  algérie: 'DZ',
  senegal: 'SN',
  sénégal: 'SN',
  mauritania: 'MR',
  mauritanie: 'MR',
  canada: 'CA',
  'united states': 'US',
  usa: 'US',
  'états-unis': 'US',
  'united kingdom': 'GB',
  uk: 'GB',
  'royaume-uni': 'GB',
  japan: 'JP',
  japon: 'JP',
  china: 'CN',
  chine: 'CN',
  europe: 'EU',
  'european union': 'EU',
  spain: 'ES',
  italy: 'IT',
  belgium: 'BE',
  switzerland: 'CH',
  netherlands: 'NL',
  portugal: 'PT',
  ireland: 'IE',
  sweden: 'SE',
  poland: 'PL',
  hungary: 'HU',
  russia: 'RU',
  malaysia: 'MY',
  'saudi arabia': 'SA',
  qatar: 'QA',
  egypt: 'EG',
  'south korea': 'KR',
  korea: 'KR',
  india: 'IN',
  australia: 'AU',
}

/** ISO-2 code for the country badge. Fallback: first two letters. */
export function isoCode(country?: string): string {
  const c = (country ?? '').trim()
  if (!c) return ''
  return ISO[c.toLowerCase()] ?? c.slice(0, 2).toUpperCase()
}

export const sameCountry = (a?: string, b?: string): boolean =>
  !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase()
