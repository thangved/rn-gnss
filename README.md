# rn-gnss

> **Note:** This package was generated with AI assistance and may require human review before production use.

React Native module for accessing GNSS (GPS) data on Android and iOS using Nitro.

## Features

- **Location updates** - Get precise location from GPS
- **Satellite status** - View satellite information (constellation, CN0, azimuth, elevation)
- **Raw GNSS measurements** - Access pseudorange, carrier phase, and other raw data (Android only)
- **Navigation messages** - Receive decoded navigation messages (Android only)

## Installation

```bash
npm install rn-gnss
cd ios && pod install
```

## Permissions

### Android

Add to your `AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />

<uses-feature android:name="android.hardware.location.gnss" android:required="false" />
```

Request permission at runtime:

```typescript
import { Platform } from 'react-native'

if (Platform.OS === 'android') {
  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
  )
}
```

### iOS

Add to your `Info.plist`:

```xml
<key>NSLocationWhenInUseUsageDescription</key>
<string>App needs location for GNSS data</string>
<key>NSLocationAlwaysAndWhenInUsageDescription</key>
<string>App needs background location for GNSS tracking</string>
```

## Usage

```typescript
import { GnssManager, GnssLocation, GnssSatellite } from 'rn-gnss'

// Create GNSS manager instance
const gnss = new GnssManager()

// Check capabilities
console.log('Capabilities:', gnss.capabilities)

// Start GNSS
gnss.start()

// Get location
const location = gnss.getLatestLocation()
if (location) {
  console.log('Latitude:', location.latitude)
  console.log('Longitude:', location.longitude)
  console.log('Accuracy:', location.accuracy, 'meters')
}

// Get satellite status
const satellites = gnss.getLatestSatelliteStatus()
satellites.forEach((sat) => {
  console.log(`SV ${sat.svid}: CN0=${sat.cn0DbHz.toFixed(1)} dB-Hz`)
  console.log(`  Constellation: ${sat.constellationType}`)
  console.log(
    `  Azimuth: ${sat.azimuthDegrees.toFixed(1)}°, Elevation: ${sat.elevationDegrees.toFixed(1)}°`
  )
})

// Stop GNSS when done
gnss.stop()
```

## API

### GnssManager

| Property       | Type               | Description                       |
| -------------- | ------------------ | --------------------------------- |
| `isStarted`    | `boolean`          | Whether GNSS is actively tracking |
| `capabilities` | `GnssCapabilities` | Bitmask of supported features     |

| Method                       | Returns                         | Description                     |
| ---------------------------- | ------------------------------- | ------------------------------- |
| `start()`                    | `void`                          | Start GNSS tracking             |
| `stop()`                     | `void`                          | Stop GNSS tracking              |
| `getLatestLocation()`        | `GnssLocation \| null`          | Last known location             |
| `getLatestSatelliteStatus()` | `GnssSatellite[]`               | Current satellite status        |
| `getLatestMeasurements()`    | `GnssMeasurementsEvent \| null` | Raw measurements (Android only) |

### Types

```typescript
interface GnssLocation {
  latitude: number
  longitude: number
  altitude: number
  speed: number
  bearing: number
  accuracy: number
  timestamp: number
}

interface GnssSatellite {
  svid: number
  constellationType: ConstellationType
  cn0DbHz: number
  elevationDegrees: number
  azimuthDegrees: number
  usedInFix: boolean
  hasAlmanacData: boolean
  hasEphemerisData: boolean
}

interface GnssMeasurement {
  timeNanos: number
  svid: number
  constellationType: ConstellationType
  cn0DbHz: number
  pseudorangeRateMps: number
  carrierFrequencyHz: number
  carrierPhase: number
  multipathIndicator: MultipathIndicator
  state: MeasurementState
}

const ConstellationType = {
  GPS: 1,
  GLONASS: 2,
  QZSS: 3,
  BEIDOU: 4,
  GALILEO: 5,
  IRNSS: 6,
  SBAS: 7,
  UNKNOWN: 0,
}
```

## Platform Differences

| Feature             | Android | iOS              |
| ------------------- | ------- | ---------------- |
| Location            | ✅ Full | ✅ Full          |
| Satellite status    | ✅ Full | ⚠️ Limited       |
| Raw measurements    | ✅ Full | ❌ Not available |
| Navigation messages | ✅ Full | ❌ Not available |

iOS Core Location does not expose raw GNSS measurements or navigation messages to third-party apps.

## License

MIT
