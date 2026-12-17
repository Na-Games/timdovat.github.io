package com.lanh.snugnook

import android.app.Activity
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.webkit.JavascriptInterface
import com.android.billingclient.api.AcknowledgePurchaseParams
import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.BillingClientStateListener
import com.android.billingclient.api.BillingFlowParams
import com.android.billingclient.api.BillingResult
import com.android.billingclient.api.PendingPurchasesParams
import com.android.billingclient.api.ProductDetails
import com.android.billingclient.api.Purchase
import com.android.billingclient.api.PurchasesUpdatedListener
import com.android.billingclient.api.QueryProductDetailsParams
import com.android.billingclient.api.QueryPurchasesParams

/**
 * Mua mot lan "Xoa quang cao" qua Google Play Billing (san pham [PRODUCT_ID]).
 * Game goi qua cau noi JS `SNBilling`; su kien tra ve bang `SN.iap._native(event)` (xem js/iap.js).
 * Google Play la nguon su that: moi lan mo / quay lai app deu hoi lai, nen cai lai may van con,
 * con hoan tien thi quang cao hien lai. Ket qua duoc nho trong may de an banner ngay ca khi mat mang.
 */
class BillingManager(
    private val activity: Activity,
    private val sendJs: (String) -> Unit,
    private val onAdFreeChanged: (Boolean) -> Unit,
) : PurchasesUpdatedListener {
    private val ui = Handler(Looper.getMainLooper())
    private val prefs = activity.getSharedPreferences("billing", Context.MODE_PRIVATE)

    @Volatile var adFree: Boolean = prefs.getBoolean(KEY_AD_FREE, false)
        private set
    @Volatile private var price = ""
    private var product: ProductDetails? = null
    private var connecting = false

    private val client: BillingClient = BillingClient.newBuilder(activity)
        .setListener(this)
        .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
        .enableAutoServiceReconnection()
        .build()

    fun start() {
        if (client.isReady || connecting) return
        connecting = true
        client.startConnection(object : BillingClientStateListener {
            override fun onBillingSetupFinished(result: BillingResult) {
                connecting = false
                if (result.responseCode != BillingClient.BillingResponseCode.OK) {
                    Log.w(TAG, "setup failed: ${result.responseCode} ${result.debugMessage}")
                    return
                }
                queryProduct()
                queryPurchases(false)
            }

            // enableAutoServiceReconnection tu ket noi lai
            override fun onBillingServiceDisconnected() { connecting = false }
        })
    }

    /** Quay lai app: giao dich cho xu ly co the vua xong, hoac don hang vua bi hoan tien. */
    fun onResume() {
        if (!client.isReady) { start(); return }
        if (product == null) queryProduct()
        queryPurchases(false)
    }

    fun destroy() { client.endConnection() }

    private fun emit(event: String) = sendJs("window.SN&&SN.iap&&SN.iap._native('$event')")

    private fun setAdFree(value: Boolean) {
        if (adFree == value) return
        adFree = value
        prefs.edit().putBoolean(KEY_AD_FREE, value).apply()
        onAdFreeChanged(value)
        emit("changed")
    }

    private fun queryProduct() {
        val params = QueryProductDetailsParams.newBuilder()
            .setProductList(listOf(
                QueryProductDetailsParams.Product.newBuilder()
                    .setProductId(PRODUCT_ID)
                    .setProductType(BillingClient.ProductType.INAPP)
                    .build(),
            ))
            .build()
        client.queryProductDetailsAsync(params) { result, details ->
            ui.post {
                val found = details.productDetailsList.firstOrNull()
                if (result.responseCode != BillingClient.BillingResponseCode.OK || found == null) {
                    Log.w(TAG, "product '$PRODUCT_ID' unavailable: ${result.responseCode} ${result.debugMessage}")
                    return@post
                }
                product = found
                // gia do Google Play tra ve, da theo tien te cua nguoi mua
                price = found.oneTimePurchaseOfferDetailsList?.firstOrNull()?.formattedPrice
                    ?: found.oneTimePurchaseOfferDetails?.formattedPrice ?: ""
                emit("changed")
            }
        }
    }

    /** @param restore true khi nguoi choi bam "Khoi phuc": bao ket qua ra man hinh. */
    private fun queryPurchases(restore: Boolean) {
        val params = QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build()
        client.queryPurchasesAsync(params) { result, purchases ->
            ui.post {
                if (result.responseCode != BillingClient.BillingResponseCode.OK) {
                    Log.w(TAG, "query purchases failed: ${result.responseCode} ${result.debugMessage}")
                    if (restore) emit("error")
                    return@post
                }
                val owned = purchases.any { isOurs(it) && it.purchaseState == Purchase.PurchaseState.PURCHASED }
                purchases.forEach { handle(it) }
                if (!owned) setAdFree(false)
                if (restore) emit(if (owned) "restored" else "nothing")
            }
        }
    }

    private fun isOurs(p: Purchase) = PRODUCT_ID in p.products

    private fun handle(p: Purchase) {
        if (!isOurs(p) || p.purchaseState != Purchase.PurchaseState.PURCHASED) return
        setAdFree(true)
        // Khong xac nhan trong 3 ngay thi Google tu hoan tien
        if (!p.isAcknowledged) {
            val params = AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.purchaseToken).build()
            client.acknowledgePurchase(params) { r -> Log.d(TAG, "acknowledge: ${r.responseCode} ${r.debugMessage}") }
        }
    }

    override fun onPurchasesUpdated(result: BillingResult, purchases: MutableList<Purchase>?) {
        ui.post {
            when (result.responseCode) {
                BillingClient.BillingResponseCode.OK -> {
                    val mine = purchases.orEmpty().filter { isOurs(it) }
                    mine.forEach { handle(it) }
                    if (mine.any { it.purchaseState == Purchase.PurchaseState.PURCHASED }) emit("bought")
                    else if (mine.any { it.purchaseState == Purchase.PurchaseState.PENDING }) emit("pending")
                }
                BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED -> queryPurchases(true)
                BillingClient.BillingResponseCode.USER_CANCELED -> {}
                else -> {
                    Log.w(TAG, "purchase failed: ${result.responseCode} ${result.debugMessage}")
                    emit("error")
                }
            }
        }
    }

    /* ---------------- cau noi JS (chay tren luong cua WebView) ---------------- */
    @JavascriptInterface
    fun isAdFree(): Boolean = adFree

    @JavascriptInterface
    fun getPrice(): String = price

    @JavascriptInterface
    fun buy() {
        ui.post {
            val details = product
            if (!client.isReady || details == null) { onResume(); emit("unavailable"); return@post }
            val item = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(details)
            details.oneTimePurchaseOfferDetailsList?.firstOrNull()?.offerToken?.let { item.setOfferToken(it) }
            val flow = BillingFlowParams.newBuilder().setProductDetailsParamsList(listOf(item.build())).build()
            val result = client.launchBillingFlow(activity, flow)
            if (result.responseCode != BillingClient.BillingResponseCode.OK) {
                Log.w(TAG, "launch failed: ${result.responseCode} ${result.debugMessage}")
                emit("error")
            }
        }
    }

    @JavascriptInterface
    fun restore() {
        ui.post {
            if (!client.isReady) { start(); emit("unavailable"); return@post }
            queryPurchases(true)
        }
    }

    companion object {
        private const val TAG = "SnugNookBilling"
        private const val KEY_AD_FREE = "ad_free"

        /** Phai trung khit voi Product ID tao tren Play Console. */
        private const val PRODUCT_ID = "remove_ads"
    }
}
