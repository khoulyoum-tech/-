package com.maalem.adhkar

import android.os.Bundle
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(AdhanNativePlugin::class.java)
        super.onCreate(savedInstanceState)
    }
}
