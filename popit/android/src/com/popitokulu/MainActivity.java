package com.popitokulu;

import android.app.Activity;
import android.app.ActivityManager;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Oyunu (assets/popit-okulu.html) tam ekran gösterir. İnternet izni yoktur, veri göndermez. */
public class MainActivity extends Activity {
    private static final String SAYFA = "file:///android_asset/popit-okulu.html";
    private WebView web;
    private boolean tam = true, kilitIstendi = false;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::geri);
        kur();
    }

    private void kur() {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.zemin));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Kopru(), "PopitApp");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {   // kaynak bağlantıları tarayıcıda açılır
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { /* tarayıcı yok */ }
                return true;
            }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {   // bellek yetmezse oyun kapanmasın, baştan açılsın
                web = null; kilitIstendi = false; v.destroy(); kur(); return true;
            }
        });
        setContentView(web);
        web.loadUrl(SAYFA);
        web.requestFocus();
        ekran();
    }

    @SuppressWarnings("deprecation")
    private void ekran() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            if (tam) c.hide(WindowInsets.Type.systemBars()); else c.show(WindowInsets.Type.systemBars());
            getWindow().setDecorFitsSystemWindows(!tam);
        } else {
            getWindow().getDecorView().setSystemUiVisibility(tam ? View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION : 0);
        }
    }

    @Override public void onWindowFocusChanged(boolean odak) { super.onWindowFocusChanged(odak); if (odak) ekran(); }
    @Override protected void onPause() { super.onPause(); if (web != null) web.onPause(); }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); ekran(); if (kilitIstendi && !kilitli()) sabitle(); }   // onay kaçırıldıysa yeniden sorulur
    @Override protected void onDestroy() { if (web != null) { web.destroy(); web = null; } super.onDestroy(); }
    @SuppressWarnings("deprecation") @Override public void onBackPressed() { geri(); }

    private void geri() {
        if (web == null) return;
        web.evaluateJavascript("window.appGeri?appGeri():'cik'", r -> { if ("\"cik\"".equals(r)) finish(); });
    }

    private void sabitle() { try { startLockTask(); } catch (Exception e) { /* cihaz sabitlemeyi desteklemiyor */ } }
    private boolean kilitli() { return ((ActivityManager) getSystemService(ACTIVITY_SERVICE)).getLockTaskModeState() != ActivityManager.LOCK_TASK_MODE_NONE; }

    /** Oyundaki düğmelerin çağırdığı işlemler. */
    private class Kopru {
        @JavascriptInterface public void tam(boolean v) { runOnUiThread(() -> { tam = v; ekran(); }); }
        @JavascriptInterface public void kilit(boolean v) {
            runOnUiThread(() -> { kilitIstendi = v; if (v) sabitle(); else try { if (kilitli()) stopLockTask(); } catch (Exception e) { /* zaten açık */ } });
        }
        @JavascriptInterface public void acikTut(boolean v) {
            runOnUiThread(() -> { if (v) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
        }
    }
}
