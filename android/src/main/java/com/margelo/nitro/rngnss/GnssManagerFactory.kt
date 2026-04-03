package com.margelo.nitro.rngnss

import android.content.Context

object GnssManagerFactory {
  fun create(context: Context): GnssManager {
    return GnssManager(context)
  }
}