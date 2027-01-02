/* Kritik Kazanım Takip · Android uygulaması
 * Program uygulamanın içinde durur ve internetsiz açılır. Bilgiler yalnız bu cihazda durur.
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
package tr.kritik.kazanimtakip;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.os.SystemClock;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Collections;

public class AnaEkran extends Activity {
  /** Uygulama içi dosyalar için ayrılmış adres; internete çıkmaz. */
  private static final String KONAK = "appassets.androidplatform.net";
  private static final String GIRIS = "https://" + KONAK + "/index.html";
  private static final int DOSYA_SEC = 1, DOSYA_KAYDET = 2;

  private FrameLayout kok;
  private WebView sayfa;
  private boolean tamEkran = true;   // uygulama doğrudan tam ekran açılır
  private ValueCallback<Uri[]> secilen;
  private byte[] kaydedilecek;
  private int kapanma;
  private long sonKapanma;

  @Override protected void onCreate(Bundle durum) {
    super.onCreate(durum);
    kok = new FrameLayout(this);
    kok.setBackgroundColor(0xFF040B14);
    setContentView(kok);
    cubuklar(false);
    kok.getViewTreeObserver().addOnGlobalLayoutListener(this::klavyeyeYerAc);
    sayfaKur();
  }

  private void sayfaKur() {
    sayfa = new WebView(this);
    sayfa.setBackgroundColor(0xFF040B14);
    WebSettings a = sayfa.getSettings();
    a.setJavaScriptEnabled(true);
    a.setDomStorageEnabled(true);
    a.setAllowFileAccess(false);
    a.setAllowContentAccess(true);
    a.setMediaPlaybackRequiresUserGesture(false);
    a.setTextZoom(100);
    sayfa.addJavascriptInterface(new Kopru(), "KtAndroid");
    sayfa.setWebViewClient(new Istemci());
    sayfa.setWebChromeClient(new Pencere());
    kok.addView(sayfa, 0, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    sayfa.loadUrl(GIRIS);
  }

  /** Sayfanın dosyalarını uygulamanın içinden verir. */
  private final class Istemci extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest istek) {
      Uri u = istek.getUrl();
      if (!KONAK.equals(u.getHost())) return null;
      String yol = u.getPath() == null || u.getPath().equals("/") ? "index.html" : u.getPath().substring(1);
      try {
        return new WebResourceResponse(tur(yol), yol.endsWith(".gz") ? null : "utf-8", getAssets().open(yol));
      } catch (IOException e) {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
      }
    }
    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest istek) {
      if (KONAK.equals(istek.getUrl().getHost())) return false;
      try { startActivity(new Intent(Intent.ACTION_VIEW, istek.getUrl())); } catch (ActivityNotFoundException e) { /* açacak uygulama yok */ }
      return true;
    }
    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {   // bellek yetmeyip sayfa kapanırsa yeniden açılır
      long z = SystemClock.elapsedRealtime(); kapanma = z - sonKapanma < 120000 ? kapanma + 1 : 1; sonKapanma = z;
      kok.removeView(v); v.destroy();
      if (kapanma > 3) { sayfa = null; finishAndRemoveTask(); Toast.makeText(AnaEkran.this, "Program açılamadı. Play Store'dan Android System WebView'ü güncelleyip yeniden deneyin.", Toast.LENGTH_LONG).show(); return true; }
      sayfaKur(); return true;
    }
  }
  private static String tur(String yol) {
    if (yol.endsWith(".html")) return "text/html";
    if (yol.endsWith(".js")) return "text/javascript";
    if (yol.endsWith(".gz")) return "application/octet-stream";
    return "text/plain";
  }

  private final class Pencere extends WebChromeClient {
    @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> geri, FileChooserParams p) {
      if (secilen != null) secilen.onReceiveValue(null);
      secilen = geri;
      Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
      i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
      try { startActivityForResult(i, DOSYA_SEC); } catch (ActivityNotFoundException e) { secilen = null; return false; }
      return true;
    }
  }

  @SuppressWarnings("deprecation")
  private void cubuklar(boolean goster) {
    getWindow().getDecorView().setSystemUiVisibility(goster ? View.SYSTEM_UI_FLAG_VISIBLE : View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
  }
  /** Dosya seçme, yazdırma, klavye ya da başka uygulamadan dönünce Android çubukları geri getirebilir; yeniden gizlenir. */
  @Override public void onWindowFocusChanged(boolean odak) { super.onWindowFocusChanged(odak); if (odak) cubuklar(!tamEkran); }
  /** Tam ekranda Android sayfayı klavyeye göre küçültmezse yazılan kutu klavyenin altında kalır; kapanan kısım kadar yer açılır. */
  private void klavyeyeYerAc() {
    Rect g = new Rect(); kok.getWindowVisibleDisplayFrame(g);
    int[] y = new int[2]; kok.getLocationOnScreen(y);
    int ust = y[1] + kok.getHeight() - g.bottom, bosluk = ust > kok.getRootView().getHeight() / 7 ? ust : 0;
    if (kok.getPaddingBottom() != bosluk) kok.setPadding(0, 0, 0, bosluk);
  }

  @Override protected void onActivityResult(int kod, int sonuc, Intent veri) {
    if (kod == DOSYA_SEC && secilen != null) {
      Uri[] l = null;
      if (sonuc == RESULT_OK && veri != null) {
        ClipData c = veri.getClipData();
        if (c != null) { l = new Uri[c.getItemCount()]; for (int i = 0; i < l.length; i++) l[i] = c.getItemAt(i).getUri(); }
        else if (veri.getData() != null) l = new Uri[] { veri.getData() };
      }
      secilen.onReceiveValue(l); secilen = null;
    } else if (kod == DOSYA_KAYDET) {
      byte[] b = kaydedilecek; kaydedilecek = null;
      if (sonuc == RESULT_OK && veri != null && veri.getData() != null && b != null) bildir(yaz(veri.getData(), b) ? "Dosya kaydedildi." : "Dosya kaydedilemedi.");
    }
  }

  private boolean yaz(Uri u, byte[] b) {
    try (OutputStream o = getContentResolver().openOutputStream(u)) { if (o == null) return false; o.write(b); return true; } catch (IOException | RuntimeException e) { return false; }
  }
  private void bildir(String y) { runOnUiThread(() -> Toast.makeText(this, y, Toast.LENGTH_LONG).show()); }

  /** Sayfanın çağırabildiği işler. Başka adres açılamadığı için yalnız programın kendisi kullanır. */
  private final class Kopru {
    @JavascriptInterface public void kaydet(String ad, String tur, String veri) {
      if (ad.isEmpty()) { bildir("Dosya kaydedilemedi."); return; }
      byte[] b = Base64.decode(veri, Base64.DEFAULT);
      String temiz = ad.replaceAll("[\\\\/:*?\"<>|\\x00-\\x1f]", "_"), t = tur.split(";")[0].trim();
      if (Build.VERSION.SDK_INT >= 29) {
        ContentValues c = new ContentValues();
        c.put(MediaStore.MediaColumns.DISPLAY_NAME, temiz);
        c.put(MediaStore.MediaColumns.MIME_TYPE, t);
        c.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
        Uri u = null;
        try { u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, c); } catch (RuntimeException e) { /* aşağıda bildirilir */ }
        boolean oldu = u != null && yaz(u, b);
        if (u != null && !oldu) getContentResolver().delete(u, null, null);
        bildir(oldu ? "İndirilenler klasörüne kaydedildi: " + temiz : "Dosya kaydedilemedi.");
      } else runOnUiThread(() -> {   // eski Android: yeri kullanıcı seçer, depolama izni gerekmez
        kaydedilecek = b;
        try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(t).putExtra(Intent.EXTRA_TITLE, temiz), DOSYA_KAYDET); }
        catch (ActivityNotFoundException e) { kaydedilecek = null; bildir("Dosya kaydedilemedi."); }
      });
    }
    /** Tam ekran: Android'in çubukları gizlenir, sayfa olduğu yerde kalır. */
    @JavascriptInterface public void tamEkran(boolean ac) { runOnUiThread(() -> { tamEkran = ac; cubuklar(!ac); }); }
    /** Döndürme kilidi: true ise ekran olduğu yönde kalır */
    @JavascriptInterface public void yonKilidi(boolean kilitle) { runOnUiThread(() -> setRequestedOrientation(kilitle ? ActivityInfo.SCREEN_ORIENTATION_LOCKED : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED)); }
    @JavascriptInterface public void yazdir(String ad) {
      runOnUiThread(() -> {
        try {
          String is = ad.isEmpty() ? "Kritik Kazanım Takip" : ad;
          ((PrintManager) getSystemService(Context.PRINT_SERVICE)).print(is, new Cikti(sayfa.createPrintDocumentAdapter(is)), new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
        } catch (RuntimeException e) { bildir("Bu tablette yazdırma açılamadı."); yazdirmaBitti(); }
      });
    }
  }
  private void yazdirmaBitti() { if (sayfa != null) sayfa.evaluateJavascript("window.__ktYazdirmaBitti && __ktYazdirmaBitti()", null); }

  /** WebView'ün çıktısı; yazdırma penceresi kapanınca sayfaya haber verir. */
  private final class Cikti extends PrintDocumentAdapter {
    private final PrintDocumentAdapter asil;
    Cikti(PrintDocumentAdapter asil) { this.asil = asil; }
    @Override public void onStart() { asil.onStart(); }
    @Override public void onLayout(PrintAttributes e, PrintAttributes y, CancellationSignal s, LayoutResultCallback g, Bundle b) { asil.onLayout(e, y, s, g, b); }
    @Override public void onWrite(PageRange[] l, ParcelFileDescriptor f, CancellationSignal s, WriteResultCallback g) { asil.onWrite(l, f, s, g); }
    @Override public void onFinish() { asil.onFinish(); yazdirmaBitti(); }
  }

  /** Geri tuşu: önce açık pencereyi kapatır, yoksa programı arkaya alır (kapatmaz). Tam ekrandan üst çubuktaki düğmeyle çıkılır. */
  @SuppressWarnings("deprecation")
  @Override public void onBackPressed() {
    if (sayfa == null) return;
    sayfa.evaluateJavascript("(() => { const d = [...document.querySelectorAll('dialog[open]')].pop(); if (!d) return false; if (d.dispatchEvent(new Event('cancel', { cancelable: true }))) d.close(); return true; })()", v -> { if (!"true".equals(v)) moveTaskToBack(true); });
  }
  @Override protected void onPause() { if (sayfa != null) sayfa.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); if (sayfa != null) sayfa.onResume(); }
  @Override protected void onDestroy() { kok.removeAllViews(); if (sayfa != null) sayfa.destroy(); sayfa = null; super.onDestroy(); }
}
