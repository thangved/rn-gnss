import {
  ConstellationType,
  MeasurementState,
  MultipathIndicator,
  NavigationMessageType,
  NavigationMessageStatus,
  GnssCapabilities,
  type GnssMeasurement,
  type GnssClock,
  type GnssMeasurementsEvent,
  type GnssSatellite,
  type GnssLocation,
  type GnssNavigationMessage,
} from './GnssManager.nitro'

describe('GnssManager types', () => {
  describe('ConstellationType', () => {
    it('should have correct GPS value', () => {
      expect(ConstellationType.GPS).toBe(1)
    })

    it('should have correct GLONASS value', () => {
      expect(ConstellationType.GLONASS).toBe(2)
    })

    it('should have correct QZSS value', () => {
      expect(ConstellationType.QZSS).toBe(3)
    })

    it('should have correct BEIDOU value', () => {
      expect(ConstellationType.BEIDOU).toBe(4)
    })

    it('should have correct GALILEO value', () => {
      expect(ConstellationType.GALILEO).toBe(5)
    })

    it('should have correct IRNSS value', () => {
      expect(ConstellationType.IRNSS).toBe(6)
    })

    it('should have correct SBAS value', () => {
      expect(ConstellationType.SBAS).toBe(7)
    })

    it('should have correct UNKNOWN value', () => {
      expect(ConstellationType.UNKNOWN).toBe(0)
    })
  })

  describe('MeasurementState', () => {
    it('should have correct INVALID value', () => {
      expect(MeasurementState.INVALID).toBe(0)
    })

    it('should have correct CODE_LOCK value', () => {
      expect(MeasurementState.CODE_LOCK).toBe(1 << 0)
    })

    it('should have correct BIT_SYNC value', () => {
      expect(MeasurementState.BIT_SYNC).toBe(1 << 1)
    })

    it('should have correct SUBFRAME_SYNC value', () => {
      expect(MeasurementState.SUBFRAME_SYNC).toBe(1 << 2)
    })

    it('should have correct TOW_DECODED value', () => {
      expect(MeasurementState.TOW_DECODED).toBe(1 << 3)
    })
  })

  describe('MultipathIndicator', () => {
    it('should have correct UNKNOWN value', () => {
      expect(MultipathIndicator.UNKNOWN).toBe(0)
    })

    it('should have correct NONE value', () => {
      expect(MultipathIndicator.NONE).toBe(1)
    })

    it('should have correct PRESENT value', () => {
      expect(MultipathIndicator.PRESENT).toBe(2)
    })
  })

  describe('NavigationMessageType', () => {
    it('should have correct GPS_L1_CA value', () => {
      expect(NavigationMessageType.GPS_L1_CA).toBe(1)
    })

    it('should have correct GPS_L2_CM value', () => {
      expect(NavigationMessageType.GPS_L2_CM).toBe(2)
    })

    it('should have correct GAL_E1_C value', () => {
      expect(NavigationMessageType.GAL_E1_C).toBe(7)
    })
  })

  describe('NavigationMessageStatus', () => {
    it('should have correct NONE value', () => {
      expect(NavigationMessageStatus.NONE).toBe(0)
    })

    it('should have correct PARITY_PASSED value', () => {
      expect(NavigationMessageStatus.PARITY_PASSED).toBe(1)
    })

    it('should have correct PARITY_REDUNDANT value', () => {
      expect(NavigationMessageStatus.PARITY_REDUNDANT).toBe(2)
    })
  })

  describe('GnssCapabilities', () => {
    it('should have correct MEASUREMENTS value', () => {
      expect(GnssCapabilities.MEASUREMENTS).toBe(1 << 0)
    })

    it('should have correct MESSAGES value', () => {
      expect(GnssCapabilities.MESSAGES).toBe(1 << 1)
    })

    it('should have correct SATELLITE_STATUS value', () => {
      expect(GnssCapabilities.SATELLITE_STATUS).toBe(1 << 2)
    })

    it('should have correct LOCATION value', () => {
      expect(GnssCapabilities.LOCATION).toBe(1 << 3)
    })
  })

  describe('GnssMeasurement', () => {
    it('should create valid measurement object', () => {
      const measurement: GnssMeasurement = {
        timeNanos: 1234567890,
        leapSecond: 18,
        timeOffsetNanos: 0,
        receivedSvTimeNanos: 123456789000000,
        receivedSvTimeUncertaintyNanos: 50,
        cn0DbHz: 45.0,
        pseudorangeRateMps: 0.0,
        pseudorangeRateUncertaintyMps: 0.1,
        accumulatedDeltaRangeState: MeasurementState.CODE_LOCK,
        accumulatedDeltaRangeMeters: 0,
        accumulatedDeltaRangeUncertaintyMeters: 0,
        carrierFrequencyHz: 1575420000,
        carrierCycles: 0,
        carrierPhase: 0.0,
        carrierPhaseUncertainty: 0.0,
        multipathIndicator: MultipathIndicator.NONE,
        snrDb: 45.0,
        state: MeasurementState.CODE_LOCK,
        svid: 1,
        constellationType: ConstellationType.GPS,
      }

      expect(measurement.timeNanos).toBe(1234567890)
      expect(measurement.svid).toBe(1)
      expect(measurement.constellationType).toBe(ConstellationType.GPS)
      expect(measurement.cn0DbHz).toBe(45.0)
    })
  })

  describe('GnssClock', () => {
    it('should create valid clock object', () => {
      const clock: GnssClock = {
        timeNanos: 1234567890,
        timeUncertaintyNanos: 10,
        fullBiasNanos: -1234567890,
        biasNanos: 0,
        biasUncertaintyNanos: 10,
        driftNanosPerSecond: 0,
        driftUncertaintyNanosPerSecond: 0,
        hardwareClockDiscontinuityCount: 0,
        leapSecond: 18,
      }

      expect(clock.timeNanos).toBe(1234567890)
      expect(clock.leapSecond).toBe(18)
    })
  })

  describe('GnssSatellite', () => {
    it('should create valid satellite object', () => {
      const satellite: GnssSatellite = {
        svid: 1,
        constellationType: ConstellationType.GPS,
        cn0DbHz: 45.0,
        elevationDegrees: 45.0,
        azimuthDegrees: 180.0,
        usedInFix: true,
        hasAlmanacData: true,
        hasEphemerisData: true,
      }

      expect(satellite.svid).toBe(1)
      expect(satellite.constellationType).toBe(ConstellationType.GPS)
      expect(satellite.usedInFix).toBe(true)
    })
  })

  describe('GnssLocation', () => {
    it('should create valid location object', () => {
      const location: GnssLocation = {
        latitude: 37.7749,
        longitude: -122.4194,
        altitude: 10.0,
        speed: 0.0,
        bearing: 0.0,
        accuracy: 5.0,
        timestamp: Date.now(),
      }

      expect(location.latitude).toBe(37.7749)
      expect(location.longitude).toBe(-122.4194)
      expect(location.accuracy).toBe(5.0)
    })

    it('should handle valid latitude range', () => {
      const location: GnssLocation = {
        latitude: 0,
        longitude: 0,
        altitude: 0,
        speed: 0,
        bearing: 0,
        accuracy: 0,
        timestamp: 0,
      }

      expect(location.latitude).toBeGreaterThanOrEqual(-90)
      expect(location.latitude).toBeLessThanOrEqual(90)
    })

    it('should handle valid longitude range', () => {
      const location: GnssLocation = {
        latitude: 0,
        longitude: 0,
        altitude: 0,
        speed: 0,
        bearing: 0,
        accuracy: 0,
        timestamp: 0,
      }

      expect(location.longitude).toBeGreaterThanOrEqual(-180)
      expect(location.longitude).toBeLessThanOrEqual(180)
    })
  })

  describe('GnssNavigationMessage', () => {
    it('should create valid navigation message object', () => {
      const message: GnssNavigationMessage = {
        type: NavigationMessageType.GPS_L1_CA,
        svid: 1,
        messageId: 1,
        submessageId: 1,
        data: new Uint8Array([0x00, 0x01, 0x02]),
        status: NavigationMessageStatus.PARITY_PASSED,
      }

      expect(message.type).toBe(NavigationMessageType.GPS_L1_CA)
      expect(message.svid).toBe(1)
      expect(message.data.length).toBe(3)
    })
  })

  describe('GnssMeasurementsEvent', () => {
    it('should create valid measurements event object', () => {
      const clock: GnssClock = {
        timeNanos: 1234567890,
        timeUncertaintyNanos: 10,
        fullBiasNanos: 0,
        biasNanos: 0,
        biasUncertaintyNanos: 0,
        driftNanosPerSecond: 0,
        driftUncertaintyNanosPerSecond: 0,
        hardwareClockDiscontinuityCount: 0,
        leapSecond: 18,
      }

      const measurements: GnssMeasurement[] = [
        {
          timeNanos: 1234567890,
          leapSecond: 18,
          timeOffsetNanos: 0,
          receivedSvTimeNanos: 123456789000000,
          receivedSvTimeUncertaintyNanos: 50,
          cn0DbHz: 45.0,
          pseudorangeRateMps: 0.0,
          pseudorangeRateUncertaintyMps: 0.1,
          accumulatedDeltaRangeState: MeasurementState.CODE_LOCK,
          accumulatedDeltaRangeMeters: 0,
          accumulatedDeltaRangeUncertaintyMeters: 0,
          carrierFrequencyHz: 1575420000,
          carrierCycles: 0,
          carrierPhase: 0.0,
          carrierPhaseUncertainty: 0.0,
          multipathIndicator: MultipathIndicator.NONE,
          snrDb: 45.0,
          state: MeasurementState.CODE_LOCK,
          svid: 1,
          constellationType: ConstellationType.GPS,
        },
      ]

      const event: GnssMeasurementsEvent = {
        clock,
        measurements,
      }

      expect(event.clock.leapSecond).toBe(18)
      expect(event.measurements.length).toBe(1)
      expect(event.measurements[0]!.svid).toBe(1)
    })
  })
})
