package com.lanh.snugnook

import android.annotation.SuppressLint
import android.os.Bundle
import android.util.Log
import android.view.View
import android.view.ViewGroup
import android.webkit.ConsoleMessage
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.view.Gravity
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader

/**
 * Vỏ Android cho game web "Snug Nook" (Tìm đồ vật).
 * WebView nạp game từ assets/ (đóng gói sẵn, chơi offline) qua WebViewAssetLoader
 * để có origin https ổn định (localStorage giữ được tiến trình).
 */
class MainActivity : AppCompatActivity() {
    private lateinit var web: WebView
    private lateinit var ads: AdsBridge
    private lateinit var billing: BillingManager
    private var resumed = false
    private val pendingJs = ArrayList<String>()

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        web = WebView(this)
        // Game phu kin man hinh; banner nam de len day man hinh, nen trong suot (hai ben thay nen game).
        // Chieu cao banner bao vao CSS (--ad-h) de cac nut o day tu nang len tranh banner.
        val bannerHost = FrameLayout(this).apply { visibility = View.GONE }
        val root = FrameLayout(this).apply {
            setBackgroundColor(0xFF231C2D.toInt())
            addView(web, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
            addView(bannerHost, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM))
        }
        setContentView(root)
        hideSystemBars()

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            allowContentAccess = false
            useWideViewPort = true
            loadWithOverviewMode = true
            textZoom = 100
        }
        web.setBackgroundColor(0xFFFFDC8F.toInt())
        web.isHapticFeedbackEnabled = true
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                assetLoader.shouldInterceptRequest(request.url)
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                // chỉ cho phép điều hướng trong game; link ngoài bị chặn
                return request.url.host != ASSET_HOST
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(m: ConsoleMessage): Boolean {
                Log.d(TAG, "[web] ${m.message()} (${m.sourceId()}:${m.lineNumber()})"); return true
            }
        }
        // Cau noi quang cao: phai gan truoc khi nap trang de js/ads.js thay window.SNAds
        // Mua "Xoa quang cao": tao truoc de biet co can tai banner / interstitial khong
        billing = BillingManager(this, ::runJs) { ads.setAdFree(it) }
        ads = AdsBridge(this, bannerHost, ::runJs, billing.adFree)
        web.addJavascriptInterface(ads, "SNAds")
        web.addJavascriptInterface(billing, "SNBilling")
        // Cai ban moi: xoa cache WebView, khong thi WebView van dung css/js cu da luu (cung ten file)
        val installed = packageManager.getPackageInfo(packageName, 0).lastUpdateTime
        val prefs = getSharedPreferences("app", MODE_PRIVATE)
        if (prefs.getLong("installed", 0L) != installed) {
            web.clearCache(true)
            prefs.edit().putLong("installed", installed).apply()
        }
        web.loadUrl("https://$ASSET_HOST/assets/index.html")
        ads.start()
        billing.start()

        // Nút Back: đưa app về nền thay vì thoát (không mất ván đang chơi)
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() { moveTaskToBack(true) }
        })
    }

    /* ---------------- toàn màn hình ---------------- */
    private fun hideSystemBars() {
        val c = WindowInsetsControllerCompat(window, window.decorView)
        c.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        c.hide(WindowInsetsCompat.Type.systemBars())
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemBars()
    }

    /** Chay JS trong game; neu app dang bi quang cao che thi doi toi luc quay lai. */
    private fun runJs(js: String) {
        runOnUiThread {
            if (resumed) web.evaluateJavascript(js, null) else pendingJs.add(js)
        }
    }

    override fun onPause() { resumed = false; ads.onHostPause(); super.onPause(); web.onPause() }
    override fun onResume() {
        super.onResume(); web.onResume(); hideSystemBars()
        resumed = true
        pendingJs.forEach { web.evaluateJavascript(it, null) }
        pendingJs.clear()
        ads.onHostResume()
        billing.onResume()
    }
    override fun onDestroy() { billing.destroy(); ads.destroy(); web.destroy(); super.onDestroy() }

    companion object {
        private const val TAG = "SnugNook"
        private const val ASSET_HOST = WebViewAssetLoader.DEFAULT_DOMAIN
    }
}
