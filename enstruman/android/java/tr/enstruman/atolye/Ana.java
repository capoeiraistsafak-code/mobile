package tr.enstruman.atolye;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Programın HTML dosyasını uygulama içinden, internetsiz çalıştırır. */
public class Ana extends Activity {
    /* Sayfa güvenli (https) bir adresten geliyor sayılır; mikrofon ancak böyle açılır. Bu adrese istek gitmez. */
    static final String KOK = "https://uygulama.enstruman.invalid/";
    static Ana acik;
    WebView web;
    PermissionRequest bekleyen;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        acik = this;
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        web = new WebView(this);
        web.setBackgroundColor(0xff0a2b30);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Kopru(), "EnstrumanApp");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (r.getUrl().toString().equals(KOK)) try {
                    return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html"));
                } catch (java.io.IOException e) { /* aşağıda boş yanıt döner */ }
                return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", null, new java.io.ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !r.getUrl().toString().startsWith(KOK);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest r) {
                boolean ses = false;
                for (String k : r.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(k)) ses = true;
                if (!ses) { r.deny(); return; }
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) ver(r);
                else { bekleyen = r; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 1); }
            }
        });
        web.loadUrl(KOK);
    }

    static void ver(PermissionRequest r) { r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); }

    @Override public void onRequestPermissionsResult(int kod, String[] izin, int[] sonuc) {
        if (kod != 1 || bekleyen == null) return;
        PermissionRequest r = bekleyen;
        bekleyen = null;
        if (sonuc.length > 0 && sonuc[0] == PackageManager.PERMISSION_GRANTED) ver(r); else r.deny();
    }

    /** Geri tuşu önce açık pencereyi kapatır; pencere yoksa uygulama arkaya geçer, metronom sürer. */
    @Override public void onBackPressed() {
        web.evaluateJavascript("(function(){var d=document.querySelector('dialog[open]');if(d){d.close();return 1}return 0})()", v -> {
            if (!"1".equals(v)) moveTaskToBack(true);
        });
    }

    @Override protected void onDestroy() {
        if (acik == this) acik = null;
        stopService(new Intent(this, Calan.class));
        web.destroy();
        super.onDestroy();
    }

    void durdur() { runOnUiThread(() -> web.evaluateJavascript("window.enstrumanDurdur&&enstrumanDurdur()", null)); }

    class Kopru {
        /** Sayfa, metronom başlayıp durunca çağırır. */
        @JavascriptInterface public void metronom(boolean calisiyor) {
            runOnUiThread(() -> {
                Intent i = new Intent(Ana.this, Calan.class);
                try {
                    if (!calisiyor) stopService(i);
                    else {
                        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED
                                && !getPreferences(0).getBoolean("bildirim", false)) {
                            getPreferences(0).edit().putBoolean("bildirim", true).apply();
                            requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 2);
                        }
                        startService(i); /* uygulama öndeyken başlar; hızlı başlat/durdur'da çökmez */
                    }
                } catch (RuntimeException e) { /* bildirim açılamazsa metronom yine çalar */ }
            });
        }
        /** Akort ya da metronom sürerken ekran kapanmasın. */
        @JavascriptInterface public void ekran(boolean acikKalsin) {
            runOnUiThread(() -> {
                if (acikKalsin) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }
    }
}
