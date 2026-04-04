import {
  getCelestrakGroup,
  svidToIdentifier,
  getConstellationName,
  CONSTELLATION_CONFIG,
} from './constellation'

describe('constellation utils', () => {
  describe('getCelestrakGroup', () => {
    it('should return correct group for GPS', () => {
      expect(getCelestrakGroup(1)).toBe('gps')
    })

    it('should return correct group for GLONASS', () => {
      expect(getCelestrakGroup(2)).toBe('glonass')
    })

    it('should return correct group for QZSS', () => {
      expect(getCelestrakGroup(3)).toBe('qzss')
    })

    it('should return correct group for BeiDou', () => {
      expect(getCelestrakGroup(4)).toBe('beidou')
    })

    it('should return correct group for Galileo', () => {
      expect(getCelestrakGroup(5)).toBe('galileo')
    })

    it('should return correct group for IRNSS', () => {
      expect(getCelestrakGroup(6)).toBe('irnss')
    })

    it('should return correct group for SBAS', () => {
      expect(getCelestrakGroup(7)).toBe('sbas')
    })

    it('should return tle for unknown constellation', () => {
      expect(getCelestrakGroup(0)).toBe('tle')
      expect(getCelestrakGroup(99)).toBe('tle')
    })
  })

  describe('getConstellationName', () => {
    it('should return correct names', () => {
      expect(getConstellationName(1)).toBe('GPS')
      expect(getConstellationName(2)).toBe('GLONASS')
      expect(getConstellationName(3)).toBe('QZSS')
      expect(getConstellationName(4)).toBe('BEIDOU')
      expect(getConstellationName(5)).toBe('GALILEO')
      expect(getConstellationName(6)).toBe('IRNSS')
      expect(getConstellationName(7)).toBe('SBAS')
      expect(getConstellationName(0)).toBe('UNKNOWN')
    })
  })

  describe('svidToIdentifier', () => {
    it('should format GPS PRN correctly', () => {
      expect(svidToIdentifier(1, 1)).toBe('PRN 01')
      expect(svidToIdentifier(1, 15)).toBe('PRN 15')
      expect(svidToIdentifier(1, 32)).toBe('PRN 32')
    })

    it('should format GLONASS correctly', () => {
      expect(svidToIdentifier(2, 1)).toBe('GLONASS-1')
      expect(svidToIdentifier(2, 24)).toBe('GLONASS-24')
    })

    it('should format QZSS correctly', () => {
      expect(svidToIdentifier(3, 1)).toBe('QZSS-1')
      expect(svidToIdentifier(3, 10)).toBe('QZSS-10')
    })

    it('should format Galileo correctly', () => {
      expect(svidToIdentifier(5, 1)).toBe('GALILEO-1')
      expect(svidToIdentifier(5, 36)).toBe('GALILEO-36')
    })

    it('should return fallback for unknown constellation', () => {
      expect(svidToIdentifier(99, 5)).toBe('SVID5')
    })
  })

  describe('CONSTELLATION_CONFIG', () => {
    it('should have correct configurations', () => {
      expect(CONSTELLATION_CONFIG[1]!.celestrakGroup).toBe('gps')
      expect(CONSTELLATION_CONFIG[1]!.idRange).toEqual([1, 32])
      expect(CONSTELLATION_CONFIG[2]!.celestrakGroup).toBe('glonass')
      expect(CONSTELLATION_CONFIG[5]!.celestrakGroup).toBe('galileo')
    })
  })
})
