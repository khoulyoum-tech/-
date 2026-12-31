package com.maalem.adhkar

import android.annotation.SuppressLint
import android.os.Bundle
import android.view.View
import android.webkit.WebSettings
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
            }
        } catch (_: Exception) {
            // Keep default bridge WebView settings if customization fails
        }
    }
}
