export type { GnssManager } from './specs/GnssManager.nitro'

export type {
  GnssLocation,
  GnssSatellite,
  GnssMeasurement,
  GnssMeasurementsEvent,
  GnssClock,
  GnssNavigationMessage,
  ConstellationType,
  MeasurementState,
  MultipathIndicator,
  NavigationMessageType,
  NavigationMessageStatus,
  GnssCapabilities,
} from './specs/GnssManager.nitro'

export {
  getSatellitePosition,
  getSatellitePositionById,
  getSatellitePositionsFromSatellites,
  enrichSatelliteStatusWithPositions,
  propagate,
  eciToGeodetic,
  greenwichMeanSiderealTime,
  julianDate,
  getTle,
  fetchTleFromAllProviders,
  getCachedTle,
  clearTleCache,
  getCelestrakGroup,
  svidToIdentifier,
  getConstellationName,
  defaultProviders,
  createProviderRegistry,
} from './utils'

export type { TleProvider, ProviderOptions } from './utils'
