import { getCelestrakGroup } from './constellation'
import { getSatellitePosition } from './sgp4'

const CELESTRAK_BASE = 'https://celestrak.org/NORAD/elements/gp.php'
const N2YO_BASE = 'https://api.n2yo.com/rest/v1/satellite'

export interface TleData {
  name: string
  line1: string
  line2: string
}

export interface CachedTle {
  data: TleData
  timestamp: number
}

export interface TleProvider<T = unknown> {
  name: string
  priority: number
  config?: T
  mapGroup?: (group: string) => string
  fetch: (group: string, svid: number, config?: T) => Promise<TleData | null>
}

export interface ProviderOptions {
  parallel?: boolean
  timeout?: number
}

const TLE_CACHE: Map<string, CachedTle> = new Map()
const CACHE_DURATION_MS = 2 * 60 * 60 * 1000

function getCacheKey(group: string, svid: number): string {
  return `${group}-${svid}`
}

export function getCachedTle(group: string, svid: number): TleData | null {
  const key = getCacheKey(group, svid)
  const cached = TLE_CACHE.get(key)

  if (!cached) return null

  const now = Date.now()
  if (now - cached.timestamp > CACHE_DURATION_MS) {
    TLE_CACHE.delete(key)
    return null
  }

  return cached.data
}

export function setCachedTle(group: string, svid: number, data: TleData): void {
  const key = getCacheKey(group, svid)
  TLE_CACHE.set(key, { data, timestamp: Date.now() })
}

function parseTle(text: string): TleData | null {
  const lines = text.trim().split('\n')
  if (lines.length < 3) return null

  const line0 = lines[0]
  const line1 = lines[1]
  const line2 = lines[2]

  if (!line0 || !line1 || !line2) return null

  return {
    name: line0.trim(),
    line1: line1.trim(),
    line2: line2.trim(),
  }
}

function createCelestrakProvider(): TleProvider {
  return {
    name: 'CelesTrak',
    priority: 0,
    fetch: async (group: string, svid: number): Promise<TleData | null> => {
      try {
        const url = `${CELESTRAK_BASE}?GROUP=${group}&FORMAT=TLE`
        const response = await fetch(url)

        if (!response.ok) {
          console.warn(`CelesTrak request failed: ${response.status}`)
          return null
        }

        const text = await response.text()
        const lines = text.split('\n').filter((line) => line.length >= 69)

        for (const line of lines) {
          if (
            line.includes(svid.toString().padStart(2, '0')) ||
            line.includes(` ${svid} `)
          ) {
            const tle = parseTle(lines.join('\n'))
            if (tle) {
              return tle
            }
          }
        }

        return null
      } catch (error) {
        console.warn(`Failed to fetch TLE from CelesTrak: ${error}`)
        return null
      }
    },
  }
}

function createN2YoProvider(): TleProvider {
  return {
    name: 'N2YO',
    priority: 1,
    mapGroup: (group: string): string => {
      const n2yoMap: Record<string, string> = {
        gps: '20',
        glonass: '21',
        galileo: '22',
        beidou: '23',
        qzss: '27',
        irnss: '24',
        sbas: '26',
      }
      return n2yoMap[group] ?? group
    },
    fetch: async (group: string, svid: number): Promise<TleData | null> => {
      try {
        const catId = (() => {
          const n2yoMap: Record<string, string> = {
            gps: '20',
            glonass: '21',
            galileo: '22',
            beidou: '23',
            qzss: '27',
            irnss: '24',
            sbas: '26',
          }
          return n2yoMap[group] ?? group
        })()
        const url = `${N2YO_BASE}/tle/${catId}/${svid}&apiKey=DEMO`
        const response = await fetch(url)

        if (!response.ok) {
          console.warn(`N2YO request failed: ${response.status}`)
          return null
        }

        const data = await response.json()
        if (data?.tle) {
          return {
            name: data.satname ?? `Satellite ${svid}`,
            line1: data.tle.split('\n')[0] ?? '',
            line2: data.tle.split('\n')[1] ?? '',
          }
        }

        return null
      } catch (error) {
        console.warn(`Failed to fetch TLE from N2YO: ${error}`)
        return null
      }
    },
  }
}

export function createProviderRegistry<T = unknown>(
  providers: TleProvider<T>[]
): {
  providers: TleProvider<T>[]
  register: (provider: TleProvider<T>) => void
  unregister: (name: string) => void
  fetch: (group: string, svid: number) => Promise<TleData | null>
} {
  const sortedProviders = [...providers].sort((a, b) => a.priority - b.priority)

  return {
    providers: sortedProviders,
    register(provider: TleProvider<T>): void {
      const index = sortedProviders.findIndex((p) => p.name === provider.name)
      if (index >= 0) {
        sortedProviders[index] = provider
      } else {
        sortedProviders.push(provider)
        sortedProviders.sort((a, b) => a.priority - b.priority)
      }
    },
    unregister(name: string): void {
      const index = sortedProviders.findIndex((p) => p.name === name)
      if (index >= 0) {
        sortedProviders.splice(index, 1)
      }
    },
    async fetch(group: string, svid: number): Promise<TleData | null> {
      for (const provider of sortedProviders) {
        const mappedGroup = provider.mapGroup?.(group) ?? group
        const result = await provider.fetch(mappedGroup, svid, provider.config)
        if (result) {
          return result
        }
      }
      return null
    },
  }
}

export const defaultProviders = createProviderRegistry([
  createCelestrakProvider(),
  createN2YoProvider(),
])

export async function fetchTleFromAllProviders(
  group: string,
  svid: number
): Promise<TleData | null> {
  const result = await defaultProviders.fetch(group, svid)
  if (result) {
    setCachedTle(group, svid, result)
  }
  return result
}

export async function getTle(
  constellationType: number,
  svid: number
): Promise<TleData | null> {
  const group = getCelestrakGroup(constellationType)

  const cached = getCachedTle(group, svid)
  if (cached) return cached

  return fetchTleFromAllProviders(group, svid)
}

export async function getSatellitePositionById(
  constellationType: number,
  svid: number,
  timestamp: number = Date.now()
): Promise<{ latitude: number; longitude: number; altitude: number } | null> {
  const group = getCelestrakGroup(constellationType)

  const cached = getCachedTle(group, svid)
  let tle = cached
  if (!tle) {
    tle = await fetchTleFromAllProviders(group, svid)
  }
  if (!tle) return null

  return getSatellitePosition(tle.line1, tle.line2, timestamp)
}

export async function getSatellitePositionsFromSatellites(
  satellites: { svid: number; constellationType: number }[],
  timestamp: number = Date.now()
): Promise<
  Map<number, { latitude: number; longitude: number; altitude: number } | null>
> {
  const results = new Map<
    number,
    { latitude: number; longitude: number; altitude: number } | null
  >()

  const grouped = new Map<number, number[]>()
  for (const sat of satellites) {
    const list = grouped.get(sat.constellationType) ?? []
    list.push(sat.svid)
    grouped.set(sat.constellationType, list)
  }

  for (const [constellationType, svids] of grouped) {
    const group = getCelestrakGroup(constellationType)

    for (const svid of svids) {
      const key = svid

      const cached = getCachedTle(group, svid)
      let tle = cached
      if (!tle) {
        tle = await fetchTleFromAllProviders(group, svid)
      }

      if (tle) {
        results.set(key, getSatellitePosition(tle.line1, tle.line2, timestamp))
      } else {
        results.set(key, null)
      }
    }
  }

  return results
}

interface GnssSatelliteWithPosition {
  svid: number
  constellationType: number
  latitude?: number
  longitude?: number
  altitude?: number
}

export async function enrichSatelliteStatusWithPositions(
  satellites: GnssSatelliteWithPosition[],
  timestamp: number = Date.now()
): Promise<void> {
  const positions = await getSatellitePositionsFromSatellites(
    satellites,
    timestamp
  )

  for (const sat of satellites) {
    const pos = positions.get(sat.svid)
    if (pos) {
      sat.latitude = pos.latitude
      sat.longitude = pos.longitude
      sat.altitude = pos.altitude
    }
  }
}

export function clearTleCache(): void {
  TLE_CACHE.clear()
}
