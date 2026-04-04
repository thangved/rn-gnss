const PI = Math.PI
const TWO_PI = 2 * PI
const RAD_PER_DEG = PI / 180
const DEG_PER_RAD = 180 / PI
const MIN_PER_DAY = 1440
const TWO_THIRDS = 2.0 / 3.0
const XKE = 0.07436691613317241
const K2 = 1.0826158e-3
const QE = 1.0e-6

function daysSinceEpoch(julianDate: number): number {
  return julianDate - 2440587.5
}

export function julianDate(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5
}

export function greenwichMeanSiderealTime(jd: number): number {
  const t = (jd - 2451545.0) / 36525.0
  let gmst =
    280.46061837 +
    360.98564736629 * (jd - 2451545.0) +
    0.000387933 * t * t -
    (t * t * t) / 38710000.0
  gmst = gmst % 360
  return (gmst * Math.PI) / 180
}

export function eciToGeodetic(
  x: number,
  y: number,
  z: number,
  gmst: number
): { latitude: number; longitude: number; altitude: number } {
  const a = 6378137.0
  const f = 1 / 298.257223563
  const b = a * (1 - f)
  const e2 = 1 - (b / a) ** 2

  const sinLat = z / Math.sqrt(x * x + y * y + z * z)
  const lat = Math.asin(sinLat)

  const lon = Math.atan2(y, x) - gmst
  const normalizedLon = ((lon + PI) % TWO_PI) - PI

  const n = a / Math.sqrt(1 - e2 * Math.sin(lat) ** 2)
  const r = Math.sqrt(x * x + y * y + z * z)
  const latSin = Math.sin(lat)
  const alt = r - n / (1 - e2 * latSin * latSin)

  return {
    latitude: lat * DEG_PER_RAD,
    longitude: normalizedLon * DEG_PER_RAD,
    altitude: alt,
  }
}

interface TleElements {
  no: number
  eo: number
  i0: number
  omega0: number
  w0: number
  m0: number
  n0: number
  bstar: number
  epochYear: number
  epochDay: number
}

function parseTle(line1: string): TleElements {
  return {
    no: parseFloat(line1.substring(65, 68)),
    eo: parseFloat('0.' + line1.substring(26, 33)),
    i0: parseFloat(line1.substring(8, 16)) * RAD_PER_DEG,
    omega0: parseFloat(line1.substring(17, 25)) * RAD_PER_DEG,
    w0: parseFloat(line1.substring(34, 42)) * RAD_PER_DEG,
    m0: parseFloat(line1.substring(43, 51)) * RAD_PER_DEG,
    n0: (parseFloat(line1.substring(52, 63)) * TWO_PI) / MIN_PER_DAY,
    bstar:
      parseFloat('0.' + line1.substring(54, 59)) *
      10 ** parseFloat(line1.substring(59, 61)),
    epochYear: parseInt('20' + line1.substring(18, 20)),
    epochDay: parseFloat(line1.substring(20, 32)),
  }
}

function sgp4(
  elements: TleElements,
  _minutesSinceEpoch: number
): { x: number; y: number; z: number } | null {
  const { no, eo, i0, omega0, w0, m0, n0 } = elements

  const kmo = K2 / (no * no)
  const mx = m0 + w0
  const a1 = Math.pow(XKE / n0, TWO_THIRDS)
  const d1 = kmo / a1
  const r1 = 1 + d1 * (1.0 + 1.5 * d1 + 2.25 * d1 * d1)
  const ao = a1 * r1

  if (ao < 1.0 / (1 + QE) || ao > 1.0 / (1 - QE)) {
    return null
  }

  const etasq = eo * eo * kmo * kmo
  const eta = ao * eo * Math.cos(mx)

  const cosE = Math.cos(eta)

  const x2 = 1 - etasq
  const x3 = 1 + eta * cosE

  if (Math.abs(1 - etasq) <= 0.0) {
    return null
  }

  const a = (kmo * (1 - etasq)) / x3
  const r = a * x2 * x3

  const x_val = r * Math.cos(2 * mx)
  const y_val = r * Math.sin(2 * mx)

  const u = Math.atan2(y_val, x_val)
  const rv = Math.sqrt(x_val * x_val + y_val * y_val)

  const cos_u = Math.cos(u)
  const sin_u = Math.sin(u)

  const cosI0 = Math.cos(i0)
  const sinI0 = Math.sin(i0)

  const node = omega0 + (w0 - 2.3752690880112997)
  const cos_node = Math.cos(node)
  const sin_node = Math.sin(node)

  const x_1 = rv * cos_u
  const y_1 = rv * sin_u

  const pos_x = x_1 * cos_node - y_1 * cosI0 * sin_node
  const pos_y = x_1 * sin_node + y_1 * cosI0 * cos_node
  const z = y_1 * sinI0

  return { x: pos_x, y: pos_y, z }
}

export function getSatellitePosition(
  line1: string,
  _line2: string,
  timestamp: number
): { latitude: number; longitude: number; altitude: number } | null {
  const elements = parseTle(line1)

  const epoch = new Date(elements.epochYear, 0, Math.floor(elements.epochDay))
  epoch.setUTCHours(0, 0, 0, 0)

  const epochJd = julianDate(epoch)
  const targetJd = julianDate(new Date(timestamp))
  const minutesSinceEpoch =
    (daysSinceEpoch(targetJd) - daysSinceEpoch(epochJd)) * MIN_PER_DAY

  const position = sgp4(elements, minutesSinceEpoch)
  if (!position) return null

  const jd = julianDate(new Date(timestamp))
  const gmst = greenwichMeanSiderealTime(jd)

  return eciToGeodetic(position.x, position.y, position.z, gmst)
}

export function propagate(
  line1: string,
  _line2: string,
  timestamp: number
): { x: number; y: number; z: number } | null {
  const elements = parseTle(line1)

  const epoch = new Date(elements.epochYear, 0, Math.floor(elements.epochDay))
  epoch.setUTCHours(0, 0, 0, 0)

  const epochJd = julianDate(epoch)
  const targetJd = julianDate(new Date(timestamp))
  const minutesSinceEpoch =
    (daysSinceEpoch(targetJd) - daysSinceEpoch(epochJd)) * MIN_PER_DAY

  return sgp4(elements, minutesSinceEpoch)
}
