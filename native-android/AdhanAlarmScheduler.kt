package com.maalem.adhkar

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import org.json.JSONObject
import java.util.Calendar

object AdhanAlarmScheduler {
    const val PREFS_NAME = "maalem_adhan_prefs"
    const val KEY_TIMINGS_JSON = "timings_json"
    const val KEY_ENABLED_JSON = "enabled_json"
    const val KEY_CITY_LABEL = "city_label"
    const val KEY_MUEZZIN_NAME = "muezzin_name"
    const val KEY_AUDIO_URL = "audio_url"
    const val KEY_IS_ENABLED = "is_enabled"
    const val KEY_SCHEDULED_COUNT = "scheduled_count"

    private const val DAYS_AHEAD = 7
    private const val BASE_REQUEST_CODE = 50000
    private val ORDERED_PRAYERS = listOf("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha")

    private val PRAYER_AR_NAMES = mapOf(
        "Fajr" to "الفجر",
        "Dhuhr" to "الظهر",
        "Asr" to "العصر",
        "Maghrib" to "المغرب",
        "Isha" to "العشاء"
    )

    fun saveConfig(
        context: Context,
        timingsJson: String,
        enabledPrayersJson: String,
        cityLabel: String,
        muezzinName: String,
        audioUrl: String,
        isEnabled: Boolean
    ) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit()
            .putString(KEY_TIMINGS_JSON, timingsJson)
            .putString(KEY_ENABLED_JSON, enabledPrayersJson)
            .putString(KEY_CITY_LABEL, cityLabel)
            .putString(KEY_MUEZZIN_NAME, muezzinName)
            .putString(KEY_AUDIO_URL, audioUrl)
            .putBoolean(KEY_IS_ENABLED, isEnabled)
            .apply()
    }

    fun cancelAll(context: Context) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val flags = PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
        for (reqCode in BASE_REQUEST_CODE until (BASE_REQUEST_CODE + DAYS_AHEAD * ORDERED_PRAYERS.size + 10)) {
            val intent = Intent(context, AdhanAlarmReceiver::class.java)
            val pi = PendingIntent.getBroadcast(context, reqCode, intent, flags)
            if (pi != null) {
                alarmManager.cancel(pi)
                pi.cancel()
            }
        }
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putInt(KEY_SCHEDULED_COUNT, 0)
            .apply()
    }

    fun scheduleFromPrefs(context: Context): Int {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val isEnabled = prefs.getBoolean(KEY_IS_ENABLED, false)
        cancelAll(context)
        if (!isEnabled) return 0

        val timingsRaw = prefs.getString(KEY_TIMINGS_JSON, null) ?: return 0
        val enabledRaw = prefs.getString(KEY_ENABLED_JSON, "{}") ?: "{}"
        val cityLabel = prefs.getString(KEY_CITY_LABEL, "الجزائر") ?: "الجزائر"
        val muezzinName = prefs.getString(KEY_MUEZZIN_NAME, "المؤذن الافتراضي") ?: "المؤذن الافتراضي"
        val audioUrl = prefs.getString(KEY_AUDIO_URL, "") ?: ""

        val timingsObj = try { JSONObject(timingsRaw) } catch (_: Exception) { return 0 }
        val enabledObj = try { JSONObject(enabledRaw) } catch (_: Exception) { JSONObject() }

        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val nowMs = System.currentTimeMillis()
        var count = 0

        for (dayOffset in 0 until DAYS_AHEAD) {
            ORDERED_PRAYERS.forEachIndexed { pIdx, prayerKey ->
                if (enabledObj.has(prayerKey) && !enabledObj.optBoolean(prayerKey, true)) {
                    return@forEachIndexed
                }
                val timeStr = timingsObj.optString(prayerKey, "").trim()
                val match = Regex("^(\\d{1,2}):(\\d{2})").find(timeStr) ?: return@forEachIndexed
                val hour = match.groupValues[1].toIntOrNull() ?: return@forEachIndexed
                val minute = match.groupValues[2].toIntOrNull() ?: return@forEachIndexed

                val cal = Calendar.getInstance().apply {
                    add(Calendar.DAY_OF_YEAR, dayOffset)
                    set(Calendar.HOUR_OF_DAY, hour)
                    set(Calendar.MINUTE, minute)
                    set(Calendar.SECOND, 0)
                    set(Calendar.MILLISECOND, 0)
                }

                // Skip alarms that already passed (allow 15s grace for immediate minute)
                if (cal.timeInMillis <= nowMs + 15_000L) {
                    return@forEachIndexed
                }

                val requestCode = BASE_REQUEST_CODE + dayOffset * ORDERED_PRAYERS.size + pIdx
                val intent = Intent(context, AdhanAlarmReceiver::class.java).apply {
                    action = "com.maalem.adhkar.ACTION_FIRE_ADHAN"
                    putExtra("prayerKey", prayerKey)
                    putExtra("prayerNameAr", PRAYER_AR_NAMES[prayerKey] ?: prayerKey)
                    putExtra("prayerTime", String.format("%02d:%02d", hour, minute))
                    putExtra("cityLabel", cityLabel)
                    putExtra("muezzinName", muezzinName)
                    putExtra("audioUrl", audioUrl)
                }

                val pi = PendingIntent.getBroadcast(
                    context,
                    requestCode,
                    intent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )

                val showIntent = Intent(context, MainActivity::class.java).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
                }
                val showPi = PendingIntent.getActivity(
                    context,
                    requestCode + 2000,
                    showIntent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                )

                try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !alarmManager.canScheduleExactAlarms()) {
                        alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cal.timeInMillis, pi)
                    } else {
                        val clockInfo = AlarmManager.AlarmClockInfo(cal.timeInMillis, showPi)
                        alarmManager.setAlarmClock(clockInfo, pi)
                    }
                    count += 1
                } catch (_: SecurityException) {
                    alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cal.timeInMillis, pi)
                    count += 1
                }
            }
        }

        prefs.edit().putInt(KEY_SCHEDULED_COUNT, count).apply()
        return count
    }

    fun getScheduledCount(context: Context): Int {
        return context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getInt(KEY_SCHEDULED_COUNT, 0)
    }
}
