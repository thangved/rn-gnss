export interface ConstellationConfig {
  celestrakGroup: string
  idPrefix: string
  idRange: [number, number]
}

export const CONSTELLATION_CONFIG: Record<number, ConstellationConfig> = {
  1: { celestrakGroup: 'gps', idPrefix: 'GPS', idRange: [1, 32] },
  2: { celestrakGroup: 'glonass', idPrefix: 'GLONASS', idRange: [1, 24] },
  3: { celestrakGroup: 'qzss', idPrefix: 'QZSS', idRange: [1, 10] },
  4: { celestrakGroup: 'beidou', idPrefix: 'BEIDOU', idRange: [1, 60] },
  5: { celestrakGroup: 'galileo', idPrefix: 'GALILEO', idRange: [1, 36] },
  6: { celestrakGroup: 'irnss', idPrefix: 'IRNSS', idRange: [1, 7] },
  7: { celestrakGroup: 'sbas', idPrefix: 'SBAS', idRange: [120, 158] },
  0: { celestrakGroup: 'tle', idPrefix: 'UNKNOWN', idRange: [0, 0] },
}

export function getCelestrakGroup(constellationType: number): string {
  return CONSTELLATION_CONFIG[constellationType]?.celestrakGroup ?? 'tle'
}

export function getConstellationName(constellationType: number): string {
  const names: Record<number, string> = {
    1: 'GPS',
    2: 'GLONASS',
    3: 'QZSS',
    4: 'BEIDOU',
    5: 'GALILEO',
    6: 'IRNSS',
    7: 'SBAS',
    0: 'UNKNOWN',
  }
  return names[constellationType] ?? 'UNKNOWN'
}

export function svidToIdentifier(
  constellationType: number,
  svid: number
): string {
  const config = CONSTELLATION_CONFIG[constellationType]
  if (!config) return `SVID${svid}`

  if (constellationType === 1) {
    return `PRN ${svid.toString().padStart(2, '0')}`
  }
  return `${config.idPrefix}-${svid}`
}
