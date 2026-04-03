package com.margelo.nitro.rngnss

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.location.GnssClock
import android.location.GnssMeasurement
import android.location.GnssMeasurementsEvent
import android.location.GnssNavigationMessage
import android.location.GnssStatus
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.util.SparseArray

import androidx.annotation.OptIn
import androidx.core.app.ActivityCompat

import com.margelo.nitro.core.HybridObject
import com.margelo.nitro.rngnss.GnssSatellite

import java.util.concurrent.atomic.AtomicReference

@OptIn(ExperimentalUnsignedTypes::class)
class GnssManager(context: Context) : HybridGnssManagerSpec() {
  private val applicationContext = context.applicationContext
  private val locationManager = applicationContext.getSystemService(Context.LOCATION_SERVICE) as LocationManager
  private val mainHandler = Handler(Looper.getMainLooper())
  
  @Volatile private var isStartedValue = false
  private val latestLocationRef = AtomicReference<Location?>(null)
  private val latestGnssStatusRef = AtomicReference<GnssStatus?>(null)
  private val latestMeasurementsEventRef = AtomicMeasuredEventReference()
  private val latestNavigationMessageRef = AtomicReference<GnssNavigationMessage?>(null)
  
  private val locationListener = object : LocationListener {
    override fun onLocationChanged(location: Location) {
      latestLocationRef.set(location)
    }
    
    override fun onProviderEnabled(provider: String) {}
    override fun onProviderDisabled(provider: String) {}
    override fun onFlushComplete(requestCode: Int) {}
    override fun onStatusChanged(provider: String, status: Int, extras: android.os.Bundle) {}
  }
  
  private val gnssStatusCallback = object : GnssStatus.Callback() {
    override fun onSatelliteStatusChanged(status: GnssStatus) {
      latestGnssStatusRef.set(status)
    }
    
    override fun onGnssStatusChanged(event: Int, statuses: SparseArray<GnssStatus>) {
      // Handle status changes if needed
    }
    
    override fun onFirstFix(timeToFirstFix: Int) {
      // First fix achieved
    }
  }
  
  private val measurementsCallback = object : GnssMeasurementsEvent.Callback() {
    @OptIn(androidx.annotation.OptIn.LegacyAbstractMethod::class)
    override fun onGnssMeasurementsReceived(event: GnssMeasurementsEvent) {
      latestMeasurementsEventRef.set(event)
    }
    
    @OptIn(androidx.annotation.OptIn.LegacyAbstractMethod::class)
    override fun onStatusChanged(status: Int) {
      // Deprecated but still needed
    }
  }
  
  private val navigationMessageCallback = object : GnssNavigationMessage.Callback() {
    @OptIn(androidx.annotation.OptIn.LegacyAbstractMethod::class)
    override fun onGnssNavigationMessageReceived(message: GnssNavigationMessage) {
      latestNavigationMessageRef.set(message)
    }
    
    @OptIn(androidx.annotation.OptIn.LegacyAbstractMethod::class)
    override fun onStatusChanged(status: Int) {
      // Deprecated but still needed
    }
  }
  
  override val isStarted: Boolean
    get() = isStartedValue
  
  override val capabilities: Double
    get() {
      var caps = 0.0
      if (hasLocationPermission()) {
        caps = caps or GnssCapabilities.LOCATION
        caps = caps or GnssCapabilities.SATELLITE_STATUS
        caps = caps or GnssCapabilities.MEASUREMENTS
        caps = caps or GnssCapabilities.MESSAGES
      }
      return caps
    }
  
  override fun start() {
    if (isStartedValue) return
    
    if (!hasLocationPermission()) {
      throw SecurityException("ACCESS_FINE_LOCATION permission is required")
    }
    
    try {
      locationManager.requestLocationUpdates(
        LocationManager.GPS_PROVIDER,
        1000,
        0f,
        locationListener,
        Looper.getMainLooper()
      )
      
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        locationManager.registerGnssStatusCallbackEx(gnssStatusCallback, mainHandler, null)
      } else {
        @Suppress("MissingPermission")
        locationManager.registerGnssStatusCallback(gnssStatusCallback)
      }
      
      @Suppress("MissingPermission")
      locationManager.registerGnssMeasurementsCallback(measurementsCallback)
      
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        @Suppress("MissingPermission")
        locationManager.registerGnssNavigationMessageCallback(navigationMessageCallback)
      }
      
      isStartedValue = true
    } catch (e: Exception) {
      throw RuntimeException("Failed to start GNSS: ${e.message}", e)
    }
  }
  
  override fun stop() {
    if (!isStartedValue) return
    
    try {
      locationManager.removeUpdates(locationListener)
      locationManager.unregisterGnssStatusCallback(gnssStatusCallback)
      locationManager.unregisterGnssMeasurementsCallback(measurementsCallback)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        locationManager.unregisterGnssNavigationMessageCallback(navigationMessageCallback)
      }
    } catch (e: Exception) {
      // Ignore errors during stop
    }
    
    isStartedValue = false
  }
  
  override fun getLatestLocation(): Variant_NullType_GnssLocation {
    val location = latestLocationRef.get()
      ?: try {
        @Suppress("MissingPermission")
        locationManager.getLastKnownLocation(LocationManager.GPS_PROVIDER)
      } catch (e: Exception) {
        null
      }
    
    return if (location != null) {
      Variant_NullType_GnssLocation.Value(
        GnssLocation(
          latitude = location.latitude,
          longitude = location.longitude,
          altitude = location.altitude,
          speed = location.speed.toDouble(),
          bearing = location.bearing.toDouble(),
          accuracy = location.accuracy.toDouble(),
          timestamp = location.time
        )
      )
    } else {
      Variant_NullType_GnssLocation.Null
    }
  }
  
  override fun getLatestSatelliteStatus(): Variant_NullType_Array_GnssSatellite_ {
    val status = latestGnssStatusRef.get() ?: return Variant_NullType_Array_GnssSatellite_(emptyArray())
    
    val satelliteCount = status.satelliteCount
    val satellites = Array(satelliteCount) { index ->
      GnssSatellite(
        svid = status.getSvid(index),
        constellationType = mapConstellationType(status.getConstellationType(index)),
        cn0DbHz = status.getCn0DbHz(index),
        elevationDegrees = status.getElevationDegrees(index).toDouble(),
        azimuthDegrees = status.getAzimuthDegrees(index).toDouble(),
        usedInFix = status.usedInFix(index),
        hasAlmanacData = status.hasAlmanacData(index),
        hasEphemerisData = status.hasEphemerisData(index)
      )
    }
    
    return Variant_NullType_Array_GnssSatellite_(satellites)
  }
  
  override fun getLatestMeasurements(): Variant_NullType_GnssMeasurementsEvent {
    val event = latestMeasurementsEventRef.getAndClear() ?: return Variant_NullType_GnssMeasurementsEvent.Null
    
    val clock = event.clock
    val jsClock = GnssClock(
      timeNanos = clock.timeNanos,
      timeUncertaintyNanos = clock.timeUncertaintyNanos,
      fullBiasNanos = clock.fullBiasNanos,
      biasNanos = clock.biasNanos,
      biasUncertaintyNanos = clock.biasUncertaintyNanos,
      driftNanosPerSecond = clock.driftNanosPerSecond,
      driftUncertaintyNanosPerSecond = clock.driftUncertaintyNanosPerSecond,
      hardwareClockDiscontinuityCount = clock.hardwareClockDiscontinuityCount,
      leapSecond = clock.leapSecond
    )
    
    val measurements = event.measurements.map { measurement ->
      GnssMeasurement(
        timeNanos = measurement.timeNanos,
        leapSecond = measurement.leapSecond,
        timeOffsetNanos = measurement.timeOffsetNanos,
        receivedSvTimeNanos = measurement.receivedSvTimeNanos,
        receivedSvTimeUncertaintyNanos = measurement.receivedSvTimeUncertaintyNanos,
        cn0DbHz = measurement.cn0DbHz,
        pseudorangeRateMps = measurement.pseudorangeRateMetersPerSecond,
        pseudorangeRateUncertaintyMps = measurement.pseudorangeRateUncertaintyMetersPerSecond,
        accumulatedDeltaRangeState = mapMeasurementState(measurement.accumulatedDeltaRangeState),
        accumulatedDeltaRangeMeters = measurement.accumulatedDeltaRangeMeters,
        accumulatedDeltaRangeUncertaintyMeters = measurement.accumulatedDeltaRangeUncertaintyMeters,
        carrierFrequencyHz = measurement.carrierFrequencyHz,
        carrierCycles = measurement.carrierCycles,
        carrierPhase = measurement.carrierPhase,
        carrierPhaseUncertainty = measurement.carrierPhaseUncertainty,
        multipathIndicator = mapMultipathIndicator(measurement.multipathIndicator),
        snrDb = measurement.snrInDb,
        state = mapMeasurementState(measurement.state),
        svid = measurement.svid,
        constellationType = mapConstellationType(measurement.constellationType)
      )
    }
    
    return Variant_NullType_GnssMeasurementsEvent.Value(
      GnssMeasurementsEvent(
        clock = jsClock,
        measurements = measurements.toTypedArray()
      )
    )
  }
  
  private fun hasLocationPermission(): Boolean {
    return ActivityCompat.checkSelfPermission(
      applicationContext,
      Manifest.permission.ACCESS_FINE_LOCATION
    ) == PackageManager.PERMISSION_GRANTED
  }
  
  private fun mapConstellationType(androidConstellation: Int): Int {
    return when (androidConstellation) {
      GnssStatus.CONSTELLATION_GPS -> ConstellationType.GPS
      GnssStatus.CONSTELLATION_GLONASS -> ConstellationType.GLONASS
      GnssStatus.CONSTELLATION_QZSS -> ConstellationType.QZSS
      GnssStatus.CONSTELLATION_BEIDOU -> ConstellationType.BEIDOU
      GnssStatus.CONSTELLATION_GALILEO -> ConstellationType.GALILEO
      GnssStatus.CONSTELLATION_IRNSS -> ConstellationType.IRNSS
      GnssStatus.CONSTELLATION_SBAS -> ConstellationType.SBAS
      else -> ConstellationType.UNKNOWN
    }
  }
  
  private fun mapMeasurementState(androidState: Int): Int {
    var state = 0
    if ((androidState and GnssMeasurement.STATE_VALID) != 0) state = state or MeasurementState.INVALID
    if ((androidState and GnssMeasurement.STATE_CODE_LOCK) != 0) state = state or MeasurementState.CODE_LOCK
    if ((androidState and GnssMeasurement.STATE_BIT_SYNC) != 0) state = state or MeasurementState.BIT_SYNC
    if ((androidState and GnssMeasurement.STATE_SUBFRAME_SYNC) != 0) state = state or MeasurementState.SUBFRAME_SYNC
    if ((androidState and GnssMeasurement.STATE_TOW_DECODED) != 0) state = state or MeasurementState.TOW_DECODED
    if ((androidState and GnssMeasurement.STATE_MSEC_AMBIGUOUS) != 0) state = state or MeasurementState.MSEC_AMBIGUOUS
    if ((androidState and GnssMeasurement.STATE_SYMBOL_SYNC) != 0) state = state or MeasurementState.SYMBOL_SYNC
    if ((androidState and GnssMeasurement.STATE_GLO_STRING_SYNC) != 0) state = state or MeasurementState.GLO_STRING_SYNC
    if ((androidState and GnssMeasurement.STATE_GLO_TOD_DECODED) != 0) state = state or MeasurementState.GLO_TOD_DECODED
    return state
  }
  
  private fun mapMultipathIndicator(androidIndicator: Int): Int {
    return when (androidIndicator) {
      GnssMeasurement.MULTIPATH_INDICATOR_NONE -> MultipathIndicator.NONE
      GnssMeasurement.MULTIPATH_INDICATOR_PRESENT -> MultipathIndicator.PRESENT
      else -> MultipathIndicator.UNKNOWN
    }
  }
  
  private class AtomicMeasuredEventReference {
    @Volatile private var event: GnssMeasurementsEvent? = null
    
    @Synchronized
    fun set(newEvent: GnssMeasurementsEvent) {
      this.event = newEvent
    }
    
    @Synchronized
    fun getAndClear(): GnssMeasurementsEvent? {
      val current = this.event
      this.event = null
      return current
    }
  }
}

private object GnssCapabilities {
  const val MEASUREMENTS = 1.0
  const val MESSAGES = 2.0
  const val SATELLITE_STATUS = 4.0
  const val LOCATION = 8.0
}

private object ConstellationType {
  const val GPS = 1
  const val GLONASS = 2
  const val QZSS = 3
  const val BEIDOU = 4
  const val GALILEO = 5
  const val IRNSS = 6
  const val SBAS = 7
  const val UNKNOWN = 0
}

private object MeasurementState {
  const val INVALID = 0
  const val CODE_LOCK = 1
  const val BIT_SYNC = 2
  const val SUBFRAME_SYNC = 4
  const val TOW_DECODED = 8
  const val MSEC_AMBIGUOUS = 16
  const val SYMBOL_SYNC = 32
  const val GLO_STRING_SYNC = 64
  const val GLO_TOD_DECODED = 128
}

private object MultipathIndicator {
  const val UNKNOWN = 0
  const val NONE = 1
  const val PRESENT = 2
}