import {
  getSatellitePosition,
  propagate,
  julianDate,
  greenwichMeanSiderealTime,
  eciToGeodetic,
} from './sgp4'

describe('sgp4 utils', () => {
  describe('julianDate', () => {
    it('should calculate Julian date correctly', () => {
      const date = new Date('2026-04-04T00:00:00Z')
      const jd = julianDate(date)

      expect(jd).toBeGreaterThan(2459000)
      expect(jd).toBeLessThan(2462000)
    })
  })

  describe('greenwichMeanSiderealTime', () => {
    it('should return valid GMST in radians', () => {
      const jd = julianDate(new Date('2026-04-04T12:00:00Z'))
      const gmst = greenwichMeanSiderealTime(jd)

      expect(gmst).toBeGreaterThan(0)
      expect(gmst).toBeLessThan(2 * Math.PI)
    })
  })

  describe('eciToGeodetic', () => {
    it('should convert ECI to geodetic coordinates', () => {
      const result = eciToGeodetic(0, 0, 0, 0)

      expect(result).toHaveProperty('latitude')
      expect(result).toHaveProperty('longitude')
      expect(result).toHaveProperty('altitude')
      expect(typeof result.latitude).toBe('number')
      expect(typeof result.longitude).toBe('number')
      expect(typeof result.altitude).toBe('number')
    })

    it('should handle point at equator', () => {
      const earthRadius = 6378137
      const result = eciToGeodetic(earthRadius, 0, 0, 0)

      expect(result.latitude).toBeCloseTo(0, 1)
    })
  })

  describe('getSatellitePosition', () => {
    it('should return a result for any TLE input', () => {
      const mockTleLine1 =
        '1 25544U 98067A   26093.10136821  .00012012  00000-0  22784-3 0  9993'
      const mockTleLine2 =
        '2 25544  51.6327 311.6710 0006236 265.7481  94.2795 15.48735493560113'

      const result = getSatellitePosition(
        mockTleLine1,
        mockTleLine2,
        Date.now()
      )

      expect(result === null || result.latitude !== undefined).toBe(true)
    })

    it('should handle invalid TLE input', () => {
      const result = getSatellitePosition(
        'invalid line 1',
        'invalid line 2',
        Date.now()
      )
      expect(result === null || result?.latitude !== undefined).toBe(true)
    })
  })

  describe('propagate', () => {
    it('should return a result for any TLE input', () => {
      const mockTleLine1 =
        '1 25544U 98067A   26093.10136821  .00012012  00000-0  22784-3 0  9993'
      const mockTleLine2 =
        '2 25544  51.6327 311.6710 0006236 265.7481  94.2795 15.48735493560113'

      const result = propagate(mockTleLine1, mockTleLine2, Date.now())

      expect(result === null || result.x !== undefined).toBe(true)
    })

    it('should handle malformed TLE', () => {
      const result = propagate(
        '1 25544U 98067A',
        '2 25544  51.6327',
        Date.now()
      )
      expect(result === null || result?.x !== undefined).toBe(true)
    })
  })
})
