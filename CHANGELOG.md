# Changelog

All notable changes to this project will be documented in this file.

## [0.1.0] - 2026-04-04

### Added

- **`getSatellitePositionById(constellationType, svid, timestamp?)`** - Get satellite position directly from constellation type and SVID (fetches TLE automatically)
- **`getSatellitePositionsFromSatellites(satellites, timestamp?)`** - Batch calculate positions for array of satellites
- **`enrichSatelliteStatusWithPositions(satellites, timestamp?)`** - Enrich `GnssSatellite` objects in-place with latitude, longitude, altitude
- **`GnssSatellite.latitude/longitude/altitude`** - New optional fields on satellite interface
- **MCP Server** - Added `mcp/` directory with Model Context Protocol server for satellite position calculations
- **Multiple TLE Providers** - Generic provider registry system supporting CelesTrak and N2YO

### Changed

- Simplified satellite position tracking API - now 2 steps instead of 3
- Updated README with simplified usage examples

### Fixed

- SGP4 propagation now properly calculates and uses `minutesSinceEpoch`

## [0.0.1] - 2026-03-22

### Added

- Initial release
- GnssManager for Android and iOS
- Satellite position calculation with SGP4
- TLE fetching from CelesTrak
