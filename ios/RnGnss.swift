import NitroModules

@objc public class RnGnss: NSObject {
  @objc public static func createGnssManager() -> HybridGnssManagerSpec {
    return GnssManager()
  }
}