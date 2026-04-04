import type { HybridObject } from 'react-native-nitro-modules'

export const ConstellationType = {
  GPS: 1,
  GLONASS: 2,
  QZSS: 3,
  BEIDOU: 4,
  GALILEO: 5,
  IRNSS: 6,
  SBAS: 7,
  UNKNOWN: 0,
} as const

export type ConstellationType =
  (typeof ConstellationType)[keyof typeof ConstellationType]

export const MeasurementState = {
  INVALID: 0,
  CODE_LOCK: 1 << 0,
  BIT_SYNC: 1 << 1,
  SUBFRAME_SYNC: 1 << 2,
  TOW_DECODED: 1 << 3,
  MSEC_AMBIGUOUS: 1 << 4,
  SYMBOL_SYNC: 1 << 5,
  GLO_STRING_SYNC: 1 << 6,
  GLO_TOD_DECODED: 1 << 7,
} as const

export type MeasurementState =
  (typeof MeasurementState)[keyof typeof MeasurementState]

export const MultipathIndicator = {
  UNKNOWN: 0,
  NONE: 1,
  PRESENT: 2,
} as const

export type MultipathIndicator =
  (typeof MultipathIndicator)[keyof typeof MultipathIndicator]

export const NavigationMessageType = {
  GPS_L1_CA: 1,
  GPS_L2_CM: 2,
  GLONASS_L1_CA: 5,
  GAL_E1_C: 7,
  BD_B1_I: 10,
  QZSS_L1_CA: 16,
  SBAS_L1_CA: 19,
} as const

export type NavigationMessageType =
  (typeof NavigationMessageType)[keyof typeof NavigationMessageType]

export const NavigationMessageStatus = {
  NONE: 0,
  PARITY_PASSED: 1,
  PARITY_REDUNDANT: 2,
} as const

export type NavigationMessageStatus =
  (typeof NavigationMessageStatus)[keyof typeof NavigationMessageStatus]

export const GnssCapabilities = {
  MEASUREMENTS: 1 << 0,
  MESSAGES: 1 << 1,
  SATELLITE_STATUS: 1 << 2,
  LOCATION: 1 << 3,
} as const

export type GnssCapabilities =
  (typeof GnssCapabilities)[keyof typeof GnssCapabilities]

export interface GnssMeasurement {
  timeNanos: number
  leapSecond: number
  timeOffsetNanos: number
  receivedSvTimeNanos: number
  receivedSvTimeUncertaintyNanos: number
  cn0DbHz: number
  pseudorangeRateMps: number
  pseudorangeRateUncertaintyMps: number
  accumulatedDeltaRangeState: MeasurementState
  accumulatedDeltaRangeMeters: number
  accumulatedDeltaRangeUncertaintyMeters: number
  carrierFrequencyHz: number
  carrierCycles: number
  carrierPhase: number
  carrierPhaseUncertainty: number
  multipathIndicator: MultipathIndicator
  snrDb: number
  state: MeasurementState
  svid: number
  constellationType: ConstellationType
}

export interface GnssClock {
  timeNanos: number
  timeUncertaintyNanos: number
  fullBiasNanos: number
  biasNanos: number
  biasUncertaintyNanos: number
  driftNanosPerSecond: number
  driftUncertaintyNanosPerSecond: number
  hardwareClockDiscontinuityCount: number
  leapSecond: number
}

export interface GnssMeasurementsEvent {
  clock: GnssClock
  measurements: GnssMeasurement[]
}

export interface GnssSatellite {
  svid: number
  constellationType: ConstellationType
  cn0DbHz: number
  elevationDegrees: number
  azimuthDegrees: number
  usedInFix: boolean
  hasAlmanacData: boolean
  hasEphemerisData: boolean
  latitude?: number
  longitude?: number
  altitude?: number
}

export interface GnssLocation {
  latitude: number
  longitude: number
  altitude: number
  speed: number
  bearing: number
  accuracy: number
  timestamp: number
}

export interface GnssNavigationMessage {
  type: NavigationMessageType
  svid: number
  messageId: number
  submessageId: number
  data: Uint8Array
  status: NavigationMessageStatus
}

export interface GnssManager extends HybridObject<{
  ios: 'swift'
  android: 'kotlin'
}> {
  readonly isStarted: boolean
  readonly capabilities: GnssCapabilities

  start(): void
  stop(): void

  getLatestLocation(): GnssLocation | null
  getLatestSatelliteStatus(): GnssSatellite[] | null
  getLatestMeasurements(): GnssMeasurementsEvent | null
}
