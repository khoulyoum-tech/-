package com.maalem.adhkar

import android.Manifest
import android.app.Activity
import android.app.AlarmManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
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

@CapacitorPlugin(
    name = "AdhanNative",
    permissions = [
        Permission(
            alias = "notifications",
            strings = [Manifest.permission.POST_NOTIFICATIONS]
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
        return JSObject().apply {
            put("isNative", true)
            put("packageName", ctx.packageName)
            put("notificationsEnabled", notifEnabled)
            put("exactAlarmAllowed", exactAllowed)
            put("batteryUnrestricted", batteryUnrestricted)
            put("scheduledCount", AdhanAlarmScheduler.getScheduledCount(ctx))
            put("defaultMuezzinName", prefs.getString(AdhanAlarmScheduler.KEY_MUEZZIN_NAME, "") ?: "")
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
        if (result.resultCode != Activity.RESULT_OK) {
            call.reject("GOOGLE_SIGNIN_CANCELLED")
            return
        }
        try {
            val task = GoogleSignIn.getSignedInAccountFromIntent(result.data)
            val account = task.getResult(ApiException::class.java)
            val idToken = account?.idToken
            if (idToken.isNullOrBlank()) {
                call.reject("MISSING_ID_TOKEN")
                return
            }
            call.resolve(JSObject().apply {
                put("idToken", idToken)
                put("email", account.email ?: "")
                put("displayName", account.displayName ?: "")
                put("photoUrl", account.photoUrl?.toString() ?: "")
            })
        } catch (e: ApiException) {
            call.reject("GOOGLE_API_ERROR_${e.statusCode}")
        } catch (e: Exception) {
            call.reject(e.message ?: "GOOGLE_SIGNIN_FAILED")
        }
    }
}
