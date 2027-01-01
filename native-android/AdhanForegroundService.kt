package com.maalem.adhkar

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.net.Uri
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import androidx.core.app.NotificationCompat

class AdhanForegroundService : Service() {
    companion object {
        const val ACTION_START_ADHAN = "com.maalem.adhkar.ACTION_START_ADHAN"
        const val ACTION_STOP_ADHAN = "com.maalem.adhkar.ACTION_STOP_ADHAN"
        private const val CHANNEL_ID = "adhan_alarm_channel_v2"
        private const val NOTIFICATION_ID = 7701
    }

    private var mediaPlayer: MediaPlayer? = null
    private var wakeLock: PowerManager.WakeLock? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP_ADHAN) {
            stopAdhanAndSelf()
            return START_NOT_STICKY
        }

        val prayerNameAr = intent?.getStringExtra("prayerNameAr") ?: "الصلاة"
        val prayerTime = intent?.getStringExtra("prayerTime") ?: ""
        val cityLabel = intent?.getStringExtra("cityLabel") ?: "الجزائر"
        val muezzinName = intent?.getStringExtra("muezzinName") ?: "المؤذن الافتراضي"
        val audioUrl = intent?.getStringExtra("audioUrl") ?: ""

        ensureNotificationChannel()
        val notification = buildNotification(prayerNameAr, prayerTime, cityLabel, muezzinName)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
            )
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }

        acquireWakeLock()
        playAdhanExclusive(audioUrl)
        return START_NOT_STICKY
    }

    private fun ensureNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val existing = nm.getNotificationChannel(CHANNEL_ID)
            if (existing == null) {
                val channel = NotificationChannel(
                    CHANNEL_ID,
                    "أذان الصلاة التلقائي",
                    NotificationManager.IMPORTANCE_HIGH
                ).apply {
                    description = "تشغيل صوت الأذان الكامل عند دخول وقت الصلاة حتى بعد إغلاق التطبيق"
                    setSound(null, null) // Sound played directly by MediaPlayer with USAGE_ALARM
                    enableVibration(true)
                    vibrationPattern = longArrayOf(0, 400, 200, 400)
                    lockscreenVisibility = Notification.VISIBILITY_PUBLIC
                }
                nm.createNotificationChannel(channel)
            }
        }
    }

    private fun buildNotification(
        prayerNameAr: String,
        prayerTime: String,
        cityLabel: String,
        muezzinName: String
    ): Notification {
        val openIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra("openAdhan", true)
            putExtra("prayerNameAr", prayerNameAr)
            putExtra("prayerTime", prayerTime)
            putExtra("nativeAdhanPlaying", true)
        }
        val openPi = PendingIntent.getActivity(
            this,
            7702,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val stopIntent = Intent(this, AdhanForegroundService::class.java).apply {
            action = ACTION_STOP_ADHAN
        }
        val stopPi = PendingIntent.getService(
            this,
            7703,
            stopIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val title = if (prayerTime.isNotBlank()) {
            "حان الآن وقت أذان $prayerNameAr ($prayerTime)"
        } else {
            "حان الآن وقت أذان $prayerNameAr"
        }

        // Actively launch full-screen Adhan UI when screen wakes
        try {
            startActivity(openIntent)
        } catch (_: Exception) {
            // Android 10+ may restrict background activity launch; fullScreenIntent notification handles lock screen
        }

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(applicationInfo.icon)
            .setContentTitle(title)
            .setContentText("$muezzinName · $cityLabel")
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setAutoCancel(false)
            .setContentIntent(openPi)
            .setFullScreenIntent(openPi, true)
            .addAction(android.R.drawable.ic_media_pause, "إيقاف الأذان", stopPi)
            .build()
    }

    @Suppress("DEPRECATION")
    private fun acquireWakeLock() {
        try {
            if (wakeLock?.isHeld == true) return
            val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
            wakeLock = pm.newWakeLock(
                PowerManager.SCREEN_BRIGHT_WAKE_LOCK or PowerManager.ACQUIRE_CAUSES_WAKEUP or PowerManager.ON_AFTER_RELEASE,
                "AdhkarAlMuslim::AdhanWakeLock"
            ).apply {
                acquire(4 * 60 * 1000L) // Safe 4-minute maximum
            }
        } catch (_: Exception) {
            try {
                val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
                wakeLock = pm.newWakeLock(
                    PowerManager.PARTIAL_WAKE_LOCK,
                    "AdhkarAlMuslim::AdhanWakeLockFallback"
                ).apply {
                    acquire(4 * 60 * 1000L)
                }
            } catch (_: Exception) {
                // Ignore wakelock failure
            }
        }
    }

    private fun releaseWakeLock() {
        try {
            if (wakeLock?.isHeld == true) {
                wakeLock?.release()
            }
        } catch (_: Exception) {
            // Ignore
        }
        wakeLock = null
    }

    private fun releasePlayer() {
        try {
            mediaPlayer?.setOnPreparedListener(null)
            mediaPlayer?.setOnCompletionListener(null)
            mediaPlayer?.setOnErrorListener(null)
            mediaPlayer?.stop()
        } catch (_: Exception) {
            // Ignore
        }
        try {
            mediaPlayer?.release()
        } catch (_: Exception) {
            // Ignore
        }
        mediaPlayer = null
    }

    private fun buildAlarmAudioAttributes(): AudioAttributes {
        return AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
            .build()
    }

    private fun playAdhanExclusive(remoteAudioUrl: String) {
        releasePlayer()

        val tryRemote = remoteAudioUrl.startsWith("https://")
        if (tryRemote) {
            try {
                val mp = MediaPlayer()
                mediaPlayer = mp
                mp.setAudioAttributes(buildAlarmAudioAttributes())
                mp.setDataSource(remoteAudioUrl)
                mp.setOnPreparedListener { player ->
                    try { player.start() } catch (_: Exception) { playBundledFallback() }
                }
                mp.setOnCompletionListener { stopAdhanAndSelf() }
                mp.setOnErrorListener { _, _, _ ->
                    playBundledFallback()
                    true
                }
                mp.prepareAsync()
                return
            } catch (_: Exception) {
                // Fall back to offline bundled MP3
            }
        }
        playBundledFallback()
    }

    private fun playBundledFallback() {
        releasePlayer()
        val rawResId = resources.getIdentifier("adhan_default", "raw", packageName)
        if (rawResId == 0) {
            stopAdhanAndSelf()
            return
        }
        try {
            val mp = MediaPlayer()
            mediaPlayer = mp
            mp.setAudioAttributes(buildAlarmAudioAttributes())
            val uri = Uri.parse("android.resource://$packageName/$rawResId")
            mp.setDataSource(this, uri)
            mp.setOnCompletionListener { stopAdhanAndSelf() }
            mp.setOnErrorListener { _, _, _ ->
                stopAdhanAndSelf()
                true
            }
            mp.prepare()
            mp.start()
        } catch (_: Exception) {
            stopAdhanAndSelf()
        }
    }

    private fun stopAdhanAndSelf() {
        releasePlayer()
        releaseWakeLock()
        try {
            stopForeground(STOP_FOREGROUND_REMOVE)
        } catch (_: Exception) {
            // Ignore
        }
        stopSelf()
    }

    override fun onDestroy() {
        releasePlayer()
        releaseWakeLock()
        super.onDestroy()
    }
}
