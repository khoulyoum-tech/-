package com.maalem.adhkar

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.app.AlarmManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import androidx.activity.result.ActivityResult
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.getcapacitor.JSObject
import com.getcapacitor.PermissionState
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.android.gms.common.api.ApiException
import java.security.MessageDigest

@CapacitorPlugin(
    name = "AdhanNative",
    permissions = [
        Permission(
            alias = "notifications",
            strings = [Manifest.permission.POST_NOTIFICATIONS]
        ),
        Permission(
            alias = "location",
            strings = [
                Manifest.permission.ACCESS_FINE_LOCATION,
                Manifest.permission.ACCESS_COARSE_LOCATION
            ]
        ),
        Permission(
            alias = "microphone",
            strings = [Manifest.permission.RECORD_AUDIO]
        ),
        Permission(
            alias = "camera",
            strings = [Manifest.permission.CAMERA]
        )
    ]
)
class AdhanNativePlugin : Plugin() {

    private fun buildStatusObject(): JSObject {
        val ctx = context
        val notifEnabled = NotificationManagerCompat.from(ctx).areNotificationsEnabled()
        val exactAllowed = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            am.canScheduleExactAlarms()
        } else {
            true
        }
        val batteryUnrestricted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val pm = ctx.getSystemService(Context.POWER_SERVICE) as PowerManager
            pm.isIgnoringBatteryOptimizations(ctx.packageName)
        } else {
            true
        }
        val prefs = ctx.getSharedPreferences(AdhanAlarmScheduler.PREFS_NAME, Context.MODE_PRIVATE)
        val fineGranted = ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        val coarseGranted = ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
        val micGranted = ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
        val camGranted = ContextCompat.checkSelfPermission(ctx, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED
        val lm = ctx.getSystemService(Context.LOCATION_SERVICE) as LocationManager
        val gpsEnabled = try {
            lm.isProviderEnabled(LocationManager.GPS_PROVIDER) || lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)
        } catch (_: Exception) {
            false
        }
        return JSObject().apply {
            put("isNative", true)
            put("packageName", ctx.packageName)
            put("notificationsEnabled", notifEnabled)
            put("exactAlarmAllowed", exactAllowed)
            put("batteryUnrestricted", batteryUnrestricted)
            put("locationGranted", fineGranted || coarseGranted)
            put("microphoneGranted", micGranted)
            put("cameraGranted", camGranted)
            put("gpsEnabled", gpsEnabled)
            put("appSha1", getAppSha1())
            put("scheduledCount", AdhanAlarmScheduler.getScheduledCount(ctx))
            put("defaultMuezzinName", prefs.getString(AdhanAlarmScheduler.KEY_MUEZZIN_NAME, "") ?: "")
        }
    }

    @Suppress("DEPRECATION")
    private fun getAppSha1(): String {
        return try {
            val pm = context.packageManager
            val certBytes: ByteArray? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                val info = pm.getPackageInfo(context.packageName, PackageManager.GET_SIGNING_CERTIFICATES)
                val signingInfo = info.signingInfo
                val sigs = if (signingInfo != null && signingInfo.hasMultipleSigners()) {
                    signingInfo.apkContentsSigners
                } else {
                    signingInfo?.signingCertificateHistory
                }
                sigs?.firstOrNull()?.toByteArray()
            } else {
                val info = pm.getPackageInfo(context.packageName, PackageManager.GET_SIGNATURES)
                info.signatures?.firstOrNull()?.toByteArray()
            }
            if (certBytes == null) return ""
            val md = MessageDigest.getInstance("SHA-1")
            val digest = md.digest(certBytes)
            digest.joinToString(":") { "%02X".format(it) }
        } catch (_: Exception) {
            ""
        }
    }

    @PluginMethod
    fun getStatus(call: PluginCall) {
        call.resolve(buildStatusObject())
    }

    @PluginMethod
    override fun requestPermissions(call: PluginCall) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (getPermissionState("notifications") != PermissionState.GRANTED) {
                requestPermissionForAlias("notifications", call, "notificationsPermCallback")
                return
            }
        }
        call.resolve(buildStatusObject())
    }

    @PermissionCallback
    private fun notificationsPermCallback(call: PluginCall) {
        call.resolve(buildStatusObject())
    }

    @PluginMethod
    fun scheduleAlarms(call: PluginCall) {
        val timingsJson = call.getString("timingsJson", "{}") ?: "{}"
        val enabledPrayersJson = call.getString("enabledPrayersJson", "{}") ?: "{}"
        val cityLabel = call.getString("cityLabel", "الجزائر") ?: "الجزائر"
        val muezzinName = call.getString("muezzinName", "المؤذن الافتراضي") ?: "المؤذن الافتراضي"
        val audioUrl = call.getString("audioUrl", "") ?: ""
        val isEnabled = call.getBoolean("isEnabled", true) ?: true

        AdhanAlarmScheduler.saveConfig(
            context,
            timingsJson,
            enabledPrayersJson,
            cityLabel,
            muezzinName,
            audioUrl,
            isEnabled
        )
        val count = AdhanAlarmScheduler.scheduleFromPrefs(context)
        call.resolve(JSObject().apply {
            put("ok", true)
            put("scheduledCount", count)
        })
    }

    @PluginMethod
    fun cancelAllAlarms(call: PluginCall) {
        AdhanAlarmScheduler.cancelAll(context)
        call.resolve(JSObject().apply { put("ok", true) })
    }

    @PluginMethod
    fun stopAdhan(call: PluginCall) {
        val intent = Intent(context, AdhanForegroundService::class.java).apply {
            action = AdhanForegroundService.ACTION_STOP_ADHAN
        }
        try {
            context.startService(intent)
        } catch (_: Exception) {
            // Ignore
        }
        call.resolve(JSObject().apply { put("ok", true) })
    }

    @PluginMethod
    fun testAdhanNow(call: PluginCall) {
        val muezzinName = call.getString("muezzinName", "المؤذن الافتراضي") ?: "المؤذن الافتراضي"
        val audioUrl = call.getString("audioUrl", "") ?: ""
        val cityLabel = call.getString("cityLabel", "الجزائر") ?: "الجزائر"

        val intent = Intent(context, AdhanForegroundService::class.java).apply {
            action = AdhanForegroundService.ACTION_START_ADHAN
            putExtra("prayerKey", "Dhuhr")
            putExtra("prayerNameAr", "تجربة الأذان")
            putExtra("prayerTime", "")
            putExtra("cityLabel", cityLabel)
            putExtra("muezzinName", muezzinName)
            putExtra("audioUrl", audioUrl)
        }
        try {
            ContextCompat.startForegroundService(context, intent)
            call.resolve(JSObject().apply { put("ok", true) })
        } catch (e: Exception) {
            call.reject(e.message ?: "Failed to start Adhan service")
        }
    }

    @PluginMethod
    fun openAppSettings(call: PluginCall) {
        try {
            val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                data = Uri.fromParts("package", context.packageName, null)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
            call.resolve(JSObject().apply { put("ok", true) })
        } catch (e: Exception) {
            call.reject(e.message ?: "Cannot open app settings")
        }
    }

    @PluginMethod
    fun openNotificationSettings(call: PluginCall) {
        try {
            val intent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
                    putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            } else {
                Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                    data = Uri.fromParts("package", context.packageName, null)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            }
            context.startActivity(intent)
            call.resolve(JSObject().apply { put("ok", true) })
        } catch (e: Exception) {
            call.reject(e.message ?: "Cannot open notification settings")
        }
    }

    @PluginMethod
    fun openBatterySettings(call: PluginCall) {
        try {
            val intent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                    data = Uri.parse("package:${context.packageName}")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            } else {
                Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                    data = Uri.fromParts("package", context.packageName, null)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            }
            context.startActivity(intent)
            call.resolve(JSObject().apply { put("ok", true) })
        } catch (_: Exception) {
            try {
                val fallback = Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(fallback)
                call.resolve(JSObject().apply { put("ok", true) })
            } catch (e: Exception) {
                call.reject(e.message ?: "Cannot open battery settings")
            }
        }
    }

    @PluginMethod
    fun openExactAlarmSettings(call: PluginCall) {
        try {
            val intent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM).apply {
                    data = Uri.parse("package:${context.packageName}")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            } else {
                Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                    data = Uri.fromParts("package", context.packageName, null)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            }
            context.startActivity(intent)
            call.resolve(JSObject().apply { put("ok", true) })
        } catch (e: Exception) {
            call.reject(e.message ?: "Cannot open exact alarm settings")
        }
    }

    @PluginMethod
    fun signInWithGoogleNative(call: PluginCall) {
        val webClientId = call.getString("webClientId", "") ?: ""
        if (webClientId.isBlank()) {
            call.reject("MISSING_WEB_CLIENT_ID")
            return
        }
        try {
            val gso = GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
                .requestIdToken(webClientId)
                .requestEmail()
                .build()
            val client = GoogleSignIn.getClient(activity, gso)
            client.signOut().addOnCompleteListener {
                try {
                    startActivityForResult(call, client.signInIntent, "handleGoogleSignInResult")
                } catch (e: Exception) {
                    call.reject(e.message ?: "GOOGLE_SIGNIN_LAUNCH_FAILED")
                }
            }
        } catch (e: Exception) {
            call.reject(e.message ?: "GOOGLE_SIGNIN_INIT_FAILED")
        }
    }

    @ActivityCallback
    private fun handleGoogleSignInResult(call: PluginCall?, result: ActivityResult) {
        if (call == null) return
        val data = result.data
        if (data == null) {
            call.reject("GOOGLE_SIGNIN_CANCELLED|CODE:${result.resultCode}")
            return
        }
        try {
            val task = GoogleSignIn.getSignedInAccountFromIntent(data)
            val account = task.getResult(ApiException::class.java)
            val idToken = account?.idToken
            if (idToken.isNullOrBlank()) {
                call.reject("MISSING_ID_TOKEN|SHA1:${getAppSha1()}")
                return
            }
            call.resolve(JSObject().apply {
                put("idToken", idToken)
                put("email", account.email ?: "")
                put("displayName", account.displayName ?: "")
                put("photoUrl", account.photoUrl?.toString() ?: "")
            })
        } catch (e: ApiException) {
            // 12501 = GoogleSignInStatusCodes.SIGN_IN_CANCELLED (user really closed the picker)
            if (e.statusCode == 12501) {
                call.reject("GOOGLE_SIGNIN_CANCELLED")
            } else {
                call.reject("GOOGLE_API_ERROR_${e.statusCode}|SHA1:${getAppSha1()}")
            }
        } catch (e: Exception) {
            if (result.resultCode != Activity.RESULT_OK) {
                call.reject("GOOGLE_SIGNIN_CANCELLED")
            } else {
                call.reject(e.message ?: "GOOGLE_SIGNIN_FAILED")
            }
        }
    }

    @PluginMethod
    fun requestAllPermissions(call: PluginCall) {
        val needed = mutableListOf<String>()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            getPermissionState("notifications") != PermissionState.GRANTED
        ) {
            needed.add("notifications")
        }
        if (getPermissionState("location") != PermissionState.GRANTED) {
            needed.add("location")
        }
        if (getPermissionState("microphone") != PermissionState.GRANTED) {
            needed.add("microphone")
        }
        if (getPermissionState("camera") != PermissionState.GRANTED) {
            needed.add("camera")
        }
        if (needed.isEmpty()) {
            call.resolve(buildStatusObject())
            return
        }
        requestPermissionForAliases(needed.toTypedArray(), call, "allPermsCallback")
    }

    @PermissionCallback
    private fun allPermsCallback(call: PluginCall) {
        call.resolve(buildStatusObject())
    }

    @PluginMethod
    fun getCurrentLocation(call: PluginCall) {
        val ctx = context
        val fineGranted = ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        val coarseGranted = ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
        if (!fineGranted && !coarseGranted) {
            requestPermissionForAlias("location", call, "locationPermCallback")
            return
        }
        fetchLocationInternal(call)
    }

    @PermissionCallback
    private fun locationPermCallback(call: PluginCall) {
        val ctx = context
        val fineGranted = ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        val coarseGranted = ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
        if (!fineGranted && !coarseGranted) {
            call.reject("LOCATION_PERMISSION_DENIED")
            return
        }
        fetchLocationInternal(call)
    }

    @SuppressLint("MissingPermission")
    private fun fetchLocationInternal(call: PluginCall) {
        val ctx = context
        val lm = ctx.getSystemService(Context.LOCATION_SERVICE) as LocationManager
        val gpsOn = try { lm.isProviderEnabled(LocationManager.GPS_PROVIDER) } catch (_: Exception) { false }
        val netOn = try { lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER) } catch (_: Exception) { false }

        if (!gpsOn && !netOn) {
            call.reject("GPS_DISABLED")
            return
        }

        // Fast check: only reuse a very fresh, accurate lastKnownLocation (< 2 minutes & < 80m accuracy)
        // so users who moved between communes (e.g. Aïn Benian vs Algiers Centre) get exact results.
        val now = System.currentTimeMillis()
        var bestLast: Location? = null
        for (provider in listOf(LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER)) {
            try {
                val loc = lm.getLastKnownLocation(provider)
                if (loc != null && (now - loc.time) < 2 * 60 * 1000L && loc.accuracy <= 80f) {
                    if (bestLast == null || loc.accuracy < bestLast.accuracy) {
                        bestLast = loc
                    }
                }
            } catch (_: Exception) {
                // Ignore provider errors
            }
        }
        if (bestLast != null) {
            call.resolve(JSObject().apply {
                put("lat", bestLast.latitude)
                put("lng", bestLast.longitude)
                put("accuracy", bestLast.accuracy.toDouble())
                put("altitude", if (bestLast.hasAltitude()) bestLast.altitude else JSObject.NULL)
            })
            return
        }

        val targetProvider = if (gpsOn) LocationManager.GPS_PROVIDER else LocationManager.NETWORK_PROVIDER
        var finished = false
        val handler = Handler(Looper.getMainLooper())

        fun resolveOnce(loc: Location?) {
            if (finished) return
            finished = true
            if (loc != null) {
                call.resolve(JSObject().apply {
                    put("lat", loc.latitude)
                    put("lng", loc.longitude)
                    put("accuracy", loc.accuracy.toDouble())
                    put("altitude", if (loc.hasAltitude()) loc.altitude else JSObject.NULL)
                })
            } else {
                call.reject("LOCATION_UNAVAILABLE")
            }
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            try {
                lm.getCurrentLocation(targetProvider, null, ctx.mainExecutor) { loc ->
                    resolveOnce(loc)
                }
                handler.postDelayed({
                    if (!finished && netOn && targetProvider != LocationManager.NETWORK_PROVIDER) {
                        try {
                            lm.getCurrentLocation(LocationManager.NETWORK_PROVIDER, null, ctx.mainExecutor) { loc ->
                                resolveOnce(loc)
                            }
                        } catch (_: Exception) {
                            resolveOnce(null)
                        }
                    } else if (!finished) {
                        resolveOnce(null)
                    }
                }, 6000L)
                return
            } catch (_: Exception) {
                // Fall back to legacy requestSingleUpdate below
            }
        }

        val listener = object : LocationListener {
            override fun onLocationChanged(location: Location) {
                try { lm.removeUpdates(this) } catch (_: Exception) {}
                resolveOnce(location)
            }
            @Deprecated("Deprecated in Java")
            override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {}
            override fun onProviderEnabled(provider: String) {}
            override fun onProviderDisabled(provider: String) {}
        }

        try {
            @Suppress("DEPRECATION")
            lm.requestSingleUpdate(targetProvider, listener, Looper.getMainLooper())
            handler.postDelayed({
                try { lm.removeUpdates(listener) } catch (_: Exception) {}
                resolveOnce(null)
            }, 9000L)
        } catch (e: Exception) {
            call.reject(e.message ?: "LOCATION_UNAVAILABLE")
        }
    }

    @PluginMethod
    fun openLocationSettings(call: PluginCall) {
        try {
            val intent = Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
            call.resolve(JSObject().apply { put("ok", true) })
        } catch (e: Exception) {
            call.reject(e.message ?: "Cannot open location settings")
        }
    }
}
