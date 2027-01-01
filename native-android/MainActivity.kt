package com.maalem.adhkar

import android.annotation.SuppressLint
import android.app.KeyguardManager
import android.content.Context
import android.os.Build
import android.os.Bundle
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebSettings
import androidx.activity.OnBackPressedCallback
import androidx.core.view.WindowCompat
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(AdhanNativePlugin::class.java)
        super.onCreate(savedInstanceState)

        // Ensure Android WebView accepts soft keyboard typing inside all search inputs/dialogs
        // and allows HTTPS + mixed-content HLS live TV/audio playback smoothly.
        try {
            bridge?.webView?.apply {
                isFocusable = true
                isFocusableInTouchMode = true
                overScrollMode = View.OVER_SCROLL_NEVER
                settings.apply {
                    javaScriptEnabled = true
                    domStorageEnabled = true
                    databaseEnabled = true
                    mediaPlaybackRequiresUserGesture = false
                    mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
                    allowFileAccess = true
                    allowContentAccess = true
                }
                addJavascriptInterface(FullscreenJsBridge(), "ZadDisplayBridge")
            }
        } catch (_: Exception) {
            // Keep default bridge WebView settings if customization fails
        }

        // Single-step hardware/gesture back navigation inside the WebView/SPA history
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                val wv = bridge?.webView
                if (wv != null && wv.canGoBack()) {
                    wv.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                    isEnabled = true
                }
            }
        })
    }

    private fun applyFullscreenMode(enable: Boolean) {
        runOnUiThread {
            try {
                WindowCompat.setDecorFitsSystemWindows(window, !enable)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    val controller = window.insetsController
                    if (controller != null) {
                        if (enable) {
                            controller.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                            controller.systemBarsBehavior =
                                WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
                        } else {
                            controller.show(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                        }
                    }
                } else {
                    @Suppress("DEPRECATION")
                    window.decorView.systemUiVisibility = if (enable) {
                        (View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                            or View.SYSTEM_UI_FLAG_FULLSCREEN
                            or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                            or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION)
                    } else {
                        View.SYSTEM_UI_FLAG_VISIBLE
                    }
                }
            } catch (_: Exception) {
                // Keep system defaults safely if device restricts system bar toggling
            }
        }
    }

    private fun applyAdhanWakeLockScreen(enable: Boolean) {
        runOnUiThread {
            try {
                if (enable) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                        setShowWhenLocked(true)
                        setTurnScreenOn(true)
                        val km = getSystemService(Context.KEYGUARD_SERVICE) as? KeyguardManager
                        km?.requestDismissKeyguard(this, null)
                    } else {
                        @Suppress("DEPRECATION")
                        window.addFlags(
                            WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
                                or WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
                                or WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD
                        )
                    }
                    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                } else {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                        setShowWhenLocked(false)
                        setTurnScreenOn(false)
                    } else {
                        @Suppress("DEPRECATION")
                        window.clearFlags(
                            WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
                                or WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
                                or WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD
                        )
                    }
                    window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                }
            } catch (_: Exception) {
                // Keep defaults safely if device restricts wake flags
            }
        }
    }

    inner class FullscreenJsBridge {
        @JavascriptInterface
        fun setFullscreen(enable: Boolean) {
            applyFullscreenMode(enable)
        }

        @JavascriptInterface
        fun wakeForAdhan(enable: Boolean) {
            applyAdhanWakeLockScreen(enable)
        }
    }
}
