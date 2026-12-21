package com.lanh.snugnook

import android.app.Activity
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.View
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.widget.FrameLayout
import com.unity3d.mediation.LevelPlay
import com.unity3d.mediation.LevelPlayAdError
import com.unity3d.mediation.LevelPlayAdInfo
import com.unity3d.mediation.LevelPlayAdSize
import com.unity3d.mediation.LevelPlayConfiguration
import com.unity3d.mediation.LevelPlayInitError
import com.unity3d.mediation.LevelPlayInitListener
import com.unity3d.mediation.LevelPlayInitRequest
import com.unity3d.mediation.banner.LevelPlayBannerAdView
import com.unity3d.mediation.banner.LevelPlayBannerAdViewListener
import com.unity3d.mediation.interstitial.LevelPlayInterstitialAd
import com.unity3d.mediation.interstitial.LevelPlayInterstitialAdListener
import com.unity3d.mediation.rewarded.LevelPlayReward
import com.unity3d.mediation.rewarded.LevelPlayRewardedAd
import com.unity3d.mediation.rewarded.LevelPlayRewardedAdListener

/**
 * Quang cao LevelPlay (ironSource + Unity Ads) cho vo WebView.
 * - Banner: nam trong [bannerHost] o day man hinh, ngoai WebView (khong de len game).
 *   Google AdMob chay QUA LevelPlay (admob-adapter, da kem Google Mobile Ads Next-Gen SDK), khong goi truc tiep.
 * - Interstitial / Rewarded: game goi qua cau noi JS `SNAds`; ket qua tra ve bang
 *   `SN.ads._native(event, place, ok)` (xem js/ads.js). Kich ban hien (khi nao, bao lau mot lan)
 *   nam het o js/ads.js; file nay chi tai va hien quang cao.
 * - Da mua "Xoa quang cao" ([adFree]): khong tai / hien banner va interstitial. Rewarded van chay.
 */
class AdsBridge(
    private val activity: Activity,
    private val bannerHost: FrameLayout,
    private val sendJs: (String) -> Unit,
    private var adFree: Boolean,
) {
    private val ui = Handler(Looper.getMainLooper())
    private var banner: LevelPlayBannerAdView? = null
    private var inter: LevelPlayInterstitialAd? = null
    private var rewarded: LevelPlayRewardedAd? = null

    @Volatile private var interReady = false
    @Volatile private var rewardReady = false
    private var interPlace = ""
    private var rewardPlace = ""
    private var rewardEarned = false
    private var interRetry = 0
    private var rewardRetry = 0
    private var bannerRetry = 0
    private var destroyed = false
    private var showing: String? = null   // "inter" / "reward" khi dang co quang cao toan man hinh
    private var showSeq = 0
    private var sdkReady = false

    fun start() {
        val request = LevelPlayInitRequest.Builder(APP_KEY).build()
        LevelPlay.init(activity, request, object : LevelPlayInitListener {
            override fun onInitFailed(error: LevelPlayInitError) {
                Log.w(TAG, "init failed: $error")
                // thuong do mat mang luc mo app: thu lai sau
                ui.postDelayed({ if (!destroyed) start() }, 30_000)
            }

            override fun onInitSuccess(configuration: LevelPlayConfiguration) {
                Log.d(TAG, "init ok")
                if (destroyed) return
                sdkReady = true
                if (!adFree) {
                    setupBanner()
                    setupInterstitial()
                }
                setupRewarded()
            }
        })
    }

    fun destroy() {
        destroyed = true
        ui.removeCallbacksAndMessages(null)
        removeBanners()
    }

    /** BillingManager goi khi mua xong (hoac bi hoan tien). Goi tren luong giao dien. */
    fun setAdFree(value: Boolean) {
        if (destroyed || adFree == value) return
        adFree = value
        if (value) {
            removeBanners()
            inter = null
            interReady = false
        } else {
            if (sdkReady) {
                setupBanner()
                setupInterstitial()
            }
        }
    }

    private fun removeBanners() {
        banner?.destroy()
        banner = null
        bannerLoaded = false; bannerLoading = false; bannerRetry = 0
        bannerHost.removeAllViews()
        bannerHost.visibility = View.GONE
        reportBannerHeight()
    }

    /** Bao ket qua ve game dung mot lan cho moi lan hien. */
    private fun finish(kind: String, ok: Boolean) {
        if (showing != kind) return
        showing = null
        if (kind == "inter") emit("interClosed", interPlace, ok) else emit("rewardClosed", rewardPlace, ok)
    }

    private fun begin(kind: String) {
        showing = kind
        val seq = ++showSeq
        // SDK khong mo duoc quang cao ma cung khong bao loi: tra game ve sau 8 giay
        ui.postDelayed({ if (showSeq == seq && !displayed) finish(kind, false) }, 8_000)
    }
    private var displayed = false

    /** MainActivity quay lai phia truoc = quang cao da dong. Neu SDK quen bao thi tu bao. */
    fun onHostResume() {
        banner?.resumeAutoRefresh()
        if (banner != null && !bannerLoaded && !bannerLoading && bannerRetry == 0) loadBanner()
        val kind = showing ?: return
        val seq = showSeq
        ui.postDelayed({ if (showSeq == seq && showing == kind) finish(kind, kind == "reward" && rewardEarned) }, 3_000)
    }

    private fun backoff(n: Int): Long = minOf(120_000L, 10_000L shl minOf(n, 4))

    private fun emit(event: String, place: String, ok: Boolean) {
        val p = place.replace(Regex("[^A-Za-z0-9_]"), "")
        sendJs("window.SN&&SN.ads&&SN.ads._native('$event','$p',$ok)")
    }

    /* ---------------- banner ---------------- */
    // Vung banner chi hien khi da co quang cao (chua co thi game chiem het man hinh).
    // Tai loi thi thu lai nhanh dan cham; loi 3 lan lien tiep thi tao lai view moi.
    private var bannerLoaded = false
    private var bannerLoading = false

    private fun showBanner() {
        bannerHost.visibility = if (bannerLoaded) View.VISIBLE else View.GONE
        bannerHost.post { reportBannerHeight() }
    }

    // Chieu cao banner (dp = px cua CSS) bao cho game qua bien CSS --ad-h; an banner thi 0.
    @Volatile private var bannerDp = 0
    private var heightWatch = false

    private fun reportBannerHeight() {
        if (!heightWatch) {
            heightWatch = true
            bannerHost.addOnLayoutChangeListener { _, _, top, _, bottom, _, oldTop, _, oldBottom ->
                if (bottom - top != oldBottom - oldTop) reportBannerHeight()
            }
        }
        val dp = if (bannerHost.visibility == View.VISIBLE)
            Math.round(bannerHost.height / activity.resources.displayMetrics.density) else 0
        if (dp == bannerDp) return
        bannerDp = dp
        sendJs("window.SN&&SN.ads&&SN.ads._bannerH($dp)")
    }

    @JavascriptInterface
    fun bannerHeight(): Int = bannerDp

    private fun setupBanner() {
        banner?.let { bannerHost.removeView(it); it.destroy() }
        val cfg = LevelPlayBannerAdView.Config.Builder()
        val size = LevelPlayAdSize.createAdaptiveAdSize(activity) ?: LevelPlayAdSize.BANNER
        cfg.setAdSize(size)
        val view = LevelPlayBannerAdView(activity, BANNER_ID, cfg.build())
        view.setBackgroundColor(android.graphics.Color.TRANSPARENT) // hai ben quang cao thay nen game
        view.setBannerListener(object : LevelPlayBannerAdViewListener {
            override fun onAdLoaded(adInfo: LevelPlayAdInfo) {
                Log.d(TAG, "banner loaded")
                bannerRetry = 0; bannerLoaded = true; bannerLoading = false
                showBanner()
            }

            override fun onAdLoadFailed(error: LevelPlayAdError) {
                Log.w(TAG, "banner load failed (#$bannerRetry): $error")
                bannerLoading = false
                // Dang co banner hien thi ma lan lam moi that bai: GIU banner cu, LevelPlay tu thu lai.
                // (Tai lai hay tao lai view luc nay se lam banner bien mat.)
                if (bannerLoaded) return
                val n = bannerRetry++
                ui.postDelayed({
                    if (destroyed || adFree || banner !== view || bannerLoaded) return@postDelayed
                    if (n % 3 == 2) setupBanner() else loadBanner()
                }, minOf(60_000L, 8_000L shl minOf(n, 3)))
            }

            override fun onAdDisplayed(adInfo: LevelPlayAdInfo) { Log.d(TAG, "banner displayed") }
            override fun onAdDisplayFailed(adInfo: LevelPlayAdInfo, error: LevelPlayAdError) { Log.w(TAG, "banner display failed: $error") }
            override fun onAdClicked(adInfo: LevelPlayAdInfo) {}
        })
        bannerHost.addView(
            view,
            FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT),
        )
        banner = view
        bannerLoaded = false; bannerLoading = false
        showBanner()
        loadBanner()
    }

    private fun loadBanner() {
        if (destroyed || bannerLoading) return
        bannerLoading = true
        banner?.loadAd()
    }

    fun onHostPause() { banner?.pauseAutoRefresh() }

    /* ---------------- interstitial ---------------- */
    private fun setupInterstitial() {
        val ad = LevelPlayInterstitialAd(INTERSTITIAL_ID)
        ad.setListener(object : LevelPlayInterstitialAdListener {
            override fun onAdLoaded(adInfo: LevelPlayAdInfo) { Log.d(TAG, "interstitial loaded"); interRetry = 0; interReady = inter === ad }

            override fun onAdLoadFailed(error: LevelPlayAdError) {
                Log.w(TAG, "interstitial load failed (#$interRetry): $error")
                interReady = false
                // thu lai nhanh (toi da 30 giay) de luc chuyen man da co san quang cao
                ui.postDelayed({ if (!destroyed && inter === ad) ad.loadAd() }, minOf(30_000L, backoff(interRetry++)))
            }

            override fun onAdDisplayed(adInfo: LevelPlayAdInfo) { displayed = true }

            override fun onAdDisplayFailed(error: LevelPlayAdError, adInfo: LevelPlayAdInfo) {
                Log.w(TAG, "interstitial display failed: $error")
                finish("inter", false)
                ad.loadAd()
            }

            override fun onAdClosed(adInfo: LevelPlayAdInfo) {
                finish("inter", true)
                ad.loadAd()
            }
        })
        inter = ad
        ad.loadAd()
    }

    /* ---------------- rewarded ---------------- */
    private fun setupRewarded() {
        val ad = LevelPlayRewardedAd(REWARDED_ID)
        ad.setListener(object : LevelPlayRewardedAdListener {
            override fun onAdLoaded(adInfo: LevelPlayAdInfo) { rewardRetry = 0; rewardReady = true }

            override fun onAdLoadFailed(error: LevelPlayAdError) {
                Log.w(TAG, "rewarded load failed (#$rewardRetry): $error")
                rewardReady = false
                ui.postDelayed({ if (!destroyed) ad.loadAd() }, backoff(rewardRetry++))
            }

            override fun onAdDisplayed(adInfo: LevelPlayAdInfo) { displayed = true }

            override fun onAdRewarded(reward: LevelPlayReward, adInfo: LevelPlayAdInfo) { rewardEarned = true }

            override fun onAdDisplayFailed(error: LevelPlayAdError, adInfo: LevelPlayAdInfo) {
                Log.w(TAG, "rewarded display failed: $error")
                finish("reward", false)
                ad.loadAd()
            }

            override fun onAdClosed(adInfo: LevelPlayAdInfo) {
                // onAdRewarded co the toi SAU onAdClosed: cho mot nhip roi moi bao ket qua
                val seq = showSeq
                ui.postDelayed({ if (showSeq == seq) finish("reward", rewardEarned) }, 700)
                ad.loadAd()
            }
        })
        rewarded = ad
        ad.loadAd()
    }

    /* ---------------- cau noi JS (chay tren luong cua WebView, khong phai luong giao dien) ---------------- */
    @JavascriptInterface
    fun isReady(type: String): Boolean =
        if (type == "reward") rewardReady else interReady

    @JavascriptInterface
    fun showInterstitial(place: String) {
        ui.post {
            if (destroyed || adFree || showing != null) { emit("interClosed", place, false); return@post }
            val main = inter?.takeIf { it.isAdReady() }
            if (main == null) { interReady = false; emit("interClosed", place, false); return@post }
            interPlace = place
            displayed = false
            begin("inter")
            interReady = false
            main.showAd(activity)
        }
    }

    @JavascriptInterface
    fun showRewarded(place: String) {
        ui.post {
            if (destroyed || showing != null) { emit("rewardClosed", place, false); return@post }
            val main = rewarded?.takeIf { it.isAdReady() }
            if (main == null) { rewardReady = false; emit("rewardClosed", place, false); return@post }
            rewardPlace = place
            rewardEarned = false
            displayed = false
            begin("reward")
            rewardReady = false
            main.showAd(activity)
        }
    }

    companion object {
        private const val TAG = "SnugNookAds"

        // LevelPlay > Snug Nook: Tim do vat
        private const val APP_KEY = "2a7741dbd"
        private const val BANNER_ID = "hc2p57rdrx5vmrzn"
        private const val INTERSTITIAL_ID = "lknlh6kfh4d5h8qf"
        private const val REWARDED_ID = "cj3b7knj1ix0947i"

    }
}
