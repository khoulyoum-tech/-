package com.maalem.adhkar

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.core.content.ContextCompat

class AdhanAlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val serviceIntent = Intent(context, AdhanForegroundService::class.java).apply {
            action = AdhanForegroundService.ACTION_START_ADHAN
            putExtra("prayerKey", intent.getStringExtra("prayerKey") ?: "Dhuhr")
            putExtra("prayerNameAr", intent.getStringExtra("prayerNameAr") ?: "الصلاة")
            putExtra("prayerTime", intent.getStringExtra("prayerTime") ?: "")
            putExtra("cityLabel", intent.getStringExtra("cityLabel") ?: "الجزائر")
            putExtra("muezzinName", intent.getStringExtra("muezzinName") ?: "المؤذن الافتراضي")
            putExtra("audioUrl", intent.getStringExtra("audioUrl") ?: "")
        }

        try {
            ContextCompat.startForegroundService(context, serviceIntent)
        } catch (_: Exception) {
            try {
                context.startService(serviceIntent)
            } catch (_: Exception) {
                // Ignore if OS strictly blocks start
            }
        }

        // Keep next 7-day rolling schedule topped up automatically
        try {
            AdhanAlarmScheduler.scheduleFromPrefs(context)
        } catch (_: Exception) {
            // Ignore scheduling error during broadcast
        }
    }
}
