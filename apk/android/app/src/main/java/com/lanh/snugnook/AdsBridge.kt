package com.lanh.snugnook

import android.app.Activity
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.View
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.widget.FrameLayout
import com.google.android.gms.ads.AdListener
import com.google.android.gms.ads.AdRequest
import com.google.android.gms.ads.AdSize
import com.google.android.gms.ads.AdView
import com.google.android.gms.ads.LoadAdError
import com.google.android.gms.ads.MobileAds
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
 *   LevelPlay truoc; khong co quang cao thi dung banner Google AdMob.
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
        if (admob == null && !adFree) setupAdmob()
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
            setupAdmob()
            if (sdkReady) {
                setupBanner()
                setupInterstitial()
            }
        }
    }

    private fun removeBanners() {
        banner?.destroy()
        banner = null
        admob?.destroy()
        admob = null
        bannerLoaded = false; bannerLoading = false; bannerRetry = 0
        admobLoaded = false; admobLoading = false; admobRetry = 0
        bannerHost.removeAllViews()
        bannerHost.visibility = View.GONE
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
        if (!bannerLoaded && admobLoaded) admob?.resume()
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
    // Hai nguon banner: LevelPlay (uu tien) va Google AdMob (du phong khi LevelPlay khong co quang cao).
    // Moi luc chi HIEN mot banner. Vung banner chi hien khi da co quang cao (chua co thi game chiem het man hinh).
    // Tai loi thi thu lai nhanh dan cham; LevelPlay loi 3 lan lien tiep thi tao lai view moi.
    private var bannerLoaded = false
    private var bannerLoading = false
    private var admob: AdView? = null
    private var admobLoaded = false
    private var admobLoading = false
    private var admobRetry = 0

    /** Chon banner dang hien: LevelPlay neu da tai, khong thi AdMob, khong co gi thi an ca vung. */
    private fun showBanner() {
        val useAdmob = !bannerLoaded && admobLoaded
        banner?.visibility = if (useAdmob) View.GONE else View.VISIBLE
        admob?.let {
            it.visibility = if (useAdmob) View.VISIBLE else View.GONE
            if (useAdmob) it.resume() else it.pause()
        }
        bannerHost.visibility = if (bannerLoaded || admobLoaded) View.VISIBLE else View.GONE
    }

    private fun setupBanner() {
        banner?.let { bannerHost.removeView(it); it.destroy() }
        val cfg = LevelPlayBannerAdView.Config.Builder()
        val size = LevelPlayAdSize.createAdaptiveAdSize(activity) ?: LevelPlayAdSize.BANNER
        cfg.setAdSize(size)
        val view = LevelPlayBannerAdView(activity, BANNER_ID, cfg.build())
        view.setBannerListener(object : LevelPlayBannerAdViewListener {
            override fun onAdLoaded(adInfo: LevelPlayAdInfo) {
                Log.d(TAG, "banner loaded")
                bannerRetry = 0; bannerLoaded = true; bannerLoading = false
                showBanner()
            }

            override fun onAdLoadFailed(error: LevelPlayAdError) {
                Log.w(TAG, "banner load failed (#$bannerRetry): $error")
                bannerLoading = false
                loadAdmob() // LevelPlay khong co quang cao: thu AdMob
                val n = bannerRetry++
                ui.postDelayed({
                    if (destroyed || adFree || banner !== view) return@postDelayed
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

    /* ---------------- banner du phong: Google AdMob ---------------- */
    private fun setupAdmob() {
        MobileAds.initialize(activity) { Log.d(TAG, "admob init ok") }
        val dm = activity.resources.displayMetrics
        val view = AdView(activity)
        view.adUnitId = ADMOB_BANNER_ID
        view.setAdSize(AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(activity, (dm.widthPixels / dm.density).toInt()))
        view.adListener = object : AdListener() {
            override fun onAdLoaded() {
                Log.d(TAG, "admob banner loaded")
                admobRetry = 0; admobLoaded = true; admobLoading = false
                showBanner()
            }

            override fun onAdFailedToLoad(error: LoadAdError) {
                Log.w(TAG, "admob banner load failed (#$admobRetry): $error")
                admobLoading = false
                val n = admobRetry++
                // chi thu lai khi LevelPlay van chua co banner
                ui.postDelayed({ if (!bannerLoaded) loadAdmob() }, minOf(120_000L, 15_000L shl minOf(n, 3)))
            }
        }
        view.visibility = View.GONE
        bannerHost.addView(
            view,
            FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT),
        )
        admob = view
        // LevelPlay im lang qua lau (mat mang luc khoi tao, khong phan hoi): van thu AdMob
        ui.postDelayed({ if (!bannerLoaded) loadAdmob() }, 10_000)
    }

    private fun loadAdmob() {
        if (destroyed || adFree || admobLoading || admobLoaded) return
        val view = admob ?: return
        admobLoading = true
        view.loadAd(AdRequest.Builder().build())
    }

    fun onHostPause() { banner?.pauseAutoRefresh(); admob?.pause() }

    /* ---------------- interstitial ---------------- */
    private fun setupInterstitial() {
        val ad = LevelPlayInterstitialAd(INTERSTITIAL_ID)
        ad.setListener(object : LevelPlayInterstitialAdListener {
            override fun onAdLoaded(adInfo: LevelPlayAdInfo) { interRetry = 0; interReady = inter === ad }

            override fun onAdLoadFailed(error: LevelPlayAdError) {
                interReady = false
                ui.postDelayed({ if (!destroyed && inter === ad) ad.loadAd() }, backoff(interRetry++))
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
    fun isReady(type: String): Boolean = if (type == "reward") rewardReady else interReady

    @JavascriptInterface
    fun showInterstitial(place: String) {
        ui.post {
            val ad = inter
            if (destroyed || adFree || ad == null || !ad.isAdReady()) { interReady = false; emit("interClosed", place, false); return@post }
            if (showing != null) { emit("interClosed", place, false); return@post }
            interPlace = place
            interReady = false
            displayed = false
            begin("inter")
            ad.showAd(activity)
        }
    }

    @JavascriptInterface
    fun showRewarded(place: String) {
        ui.post {
            val ad = rewarded
            if (destroyed || ad == null || !ad.isAdReady()) { rewardReady = false; emit("rewardClosed", place, false); return@post }
            if (showing != null) { emit("rewardClosed", place, false); return@post }
            rewardPlace = place
            rewardEarned = false
            rewardReady = false
            displayed = false
            begin("reward")
            ad.showAd(activity)
        }
    }

    companion object {
        private const val TAG = "SnugNookAds"

        // LevelPlay > Snug Nook: Tim do vat
        private const val APP_KEY = "2a7741dbd"
        private const val BANNER_ID = "hc2p57rdrx5vmrzn"
        private const val INTERSTITIAL_ID = "lknlh6kfh4d5h8qf"
        private const val REWARDED_ID = "cj3b7knj1ix0947i"

        // Google AdMob: chi dung cho banner du phong (ma ung dung AdMob nam trong AndroidManifest.xml)
        private const val ADMOB_BANNER_ID = "ca-app-pub-4167419378948267/5388988546"
    }
}
