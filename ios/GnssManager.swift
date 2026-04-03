import Foundation
import CoreLocation
import NitroModules

public class GnssManager: HybridGnssManagerSpec_protocol, HybridGnssManagerSpec_base, CLLocationManagerDelegate {
  private let locationManager = CLLocationManager()
  private var latestLocation: CLLocation?
  private var isStartedValue = false
  private var capabilitiesValue: Double = 0
  
  public override init() {
    super.init()
    locationManager.delegate = self
    locationManager.desiredAccuracy = kCLLocationAccuracyBestForNavigation
    locationManager.distanceFilter = 0
    locationManager.allowsBackgroundLocationUpdates = true
    locationManager.pausesLocationUpdatesAutomatically = false
  }
  
  public var isStarted: Bool {
    return isStartedValue
  }
  
  public var capabilities: Double {
    var caps: Double = 0
    caps = caps + GnssCapabilities.LOCATION
    
    if #available(iOS 14.0, *) {
      if locationManager.authorizationStatus == .authorizedWhenInUse ||
         locationManager.authorizationStatus == .authorizedAlways {
        caps = caps + GnssCapabilities.SATELLITE_STATUS
      }
    } else {
      if CLLocationManager.authorizationStatus() == .authorizedWhenInUse ||
         CLLocationManager.authorizationStatus() == .authorizedAlways {
        caps = caps + GnssCapabilities.SATELLITE_STATUS
      }
    }
    
    return caps
  }
  
  public func start() throws {
    guard !isStartedValue else { return }
    
    let status: CLAuthorizationStatus
    if #available(iOS 14.0, *) {
      status = locationManager.authorizationStatus
    } else {
      status = CLLocationManager.authorizationStatus()
    }
    
    guard status == .authorizedWhenInUse || status == .authorizedAlways else {
      throw GnssError.permissionDenied
    }
    
    locationManager.startUpdatingLocation()
    isStartedValue = true
  }
  
  public func stop() throws {
    guard isStartedValue else { return }
    
    locationManager.stopUpdatingLocation()
    isStartedValue = false
  }
  
  public func getLatestLocation() throws -> Variant_NullType_GnssLocation {
    guard let location = latestLocation else {
      return Variant_NullType_GnssLocation.first(NullType())
    }
    
    let gnssLocation = GnssLocation(
      latitude: location.coordinate.latitude,
      longitude: location.coordinate.longitude,
      altitude: location.altitude,
      speed: location.speed >= 0 ? location.speed : 0,
      bearing: location.course >= 0 ? location.course : 0,
      accuracy: location.horizontalAccuracy,
      timestamp: Int(location.timestamp.timeIntervalSince1970 * 1000)
    )
    
    return Variant_NullType_GnssLocation.second(gnssLocation)
  }
  
  public func getLatestSatelliteStatus() throws -> Variant_NullType__GnssSatellite_ {
    return Variant_NullType__GnssSatellite_([])
  }
  
  public func getLatestMeasurements() throws -> Variant_NullType_GnssMeasurementsEvent {
    return Variant_NullType_GnssMeasurementsEvent.first(NullType())
  }
  
  public func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
    guard let location = locations.last else { return }
    latestLocation = location
  }
  
  public func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
    print("Location manager failed with error: \(error.localizedDescription)")
  }
  
  @available(iOS 14.0, *)
  public func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
    // Handle authorization changes if needed
  }
  
  public func toString() -> String {
    return "[HybridObject GnssManager]"
  }
}

private struct GnssCapabilities {
  static let MEASUREMENTS: Double = 1
  static let MESSAGES: Double = 2
  static let SATELLITE_STATUS: Double = 4
  static let LOCATION: Double = 8
}

private struct ConstellationType {
  static let GPS: Int = 1
  static let GLONASS: Int = 2
  static let QZSS: Int = 3
  static let BEIDOU: Int = 4
  static let GALILEO: Int = 5
  static let IRNSS: Int = 6
  static let SBAS: Int = 7
  static let UNKNOWN: Int = 0
}

public enum GnssError: Error, Swift.Error {
  case permissionDenied
  case notSupported
  case unknown
  
  public var localizedDescription: String {
    switch self {
    case .permissionDenied:
      return "Location permission is required"
    case .notSupported:
      return "GNSS is not supported on this device"
    case .unknown:
      return "An unknown error occurred"
    }
  }
}