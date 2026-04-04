import { getCachedTle, setCachedTle, clearTleCache } from './tle'
import type { TleData } from './tle'

describe('tle utils', () => {
  beforeEach(() => {
    clearTleCache()
  })

  afterEach(() => {
    clearTleCache()
  })

  describe('cache operations', () => {
    it('should return null for non-cached TLE', () => {
      const result = getCachedTle('gps', 1)
      expect(result).toBeNull()
    })

    it('should cache and retrieve TLE', () => {
      const mockTle: TleData = {
        name: 'GPS BIIR-2',
        line1:
          '1 24876U 97035A   26092.91622498  .00000027  00000-0  00000-0 0  9993',
        line2:
          '2 24876  53.5368 304.8919 0157130 215.8171 243.8751  2.00565539123456',
      }

      setCachedTle('gps', 1, mockTle)

      const result = getCachedTle('gps', 1)
      expect(result).not.toBeNull()
      expect(result?.name).toBe('GPS BIIR-2')
      expect(result?.line1).toBe(mockTle.line1)
      expect(result?.line2).toBe(mockTle.line2)
    })

    it('should return null for different group', () => {
      const mockTle: TleData = {
        name: 'GPS BIIR-2',
        line1:
          '1 24876U 97035A   26092.91622498  .00000027  00000-0  00000-0 0  9993',
        line2:
          '2 24876  53.5368 304.8919 0157130 215.8171 243.8751  2.00565539123456',
      }

      setCachedTle('gps', 1, mockTle)
      const result = getCachedTle('glonass', 1)

      expect(result).toBeNull()
    })

    it('should clear all cached TLEs', () => {
      const mockTle: TleData = {
        name: 'GPS BIIR-2',
        line1:
          '1 24876U 97035A   26092.91622498  .00000027  00000-0  00000-0 0  9993',
        line2:
          '2 24876  53.5368 304.8919 0157130 215.8171 243.8751  2.00565539123456',
      }

      setCachedTle('gps', 1, mockTle)
      setCachedTle('gps', 2, mockTle)

      clearTleCache()

      expect(getCachedTle('gps', 1)).toBeNull()
      expect(getCachedTle('gps', 2)).toBeNull()
    })
  })

  describe('fetchTleFromCelestrak', () => {
    it.todo('should fetch TLE from network (requires network access)')
  })
})
